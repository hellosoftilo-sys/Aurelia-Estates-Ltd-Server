import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MemoryCacheService } from '../../common/cache/memory-cache.module';
import { InquiryStatus, InvoiceStatus, Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AdminCreateInquiryDto } from './dto/admin-create-inquiry.dto';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { QueryInquiryDto } from './dto/query-inquiry.dto';
import { UpdateInquiryStatusDto } from './dto/update-inquiry-status.dto';
import { buildCrmAnalytics } from './inquiries-analytics.helper';

const INQUIRY_INCLUDE = {
  property: {
    select: { id: true, title: true, slug: true },
  },
  invoices: {
    select: {
      id: true,
      invoiceNumber: true,
      totalBdt: true,
      paidBdt: true,
      status: true,
    },
    orderBy: { createdAt: 'desc' as const },
  },
} as const;

@Injectable()
export class InquiriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: MemoryCacheService,
  ) {}

  private invalidateAnalyticsCache(): void {
    this.cache.invalidatePrefix('analytics:');
  }

  private parseOptionalDate(value: string | undefined, field: string): Date | null | undefined {
    if (value === undefined) return undefined;
    if (!value.trim()) return null;
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException(`Invalid ${field}.`);
    }
    return parsed;
  }

  private async resolvePropertyRef(propertyId?: string, preferredProperty?: string) {
    let resolvedPropertyId: string | null = null;
    let resolvedTitle = preferredProperty?.trim() || null;

    if (propertyId?.trim()) {
      const property = await this.prisma.property.findUnique({
        where: { id: propertyId.trim() },
        select: { id: true, title: true },
      });
      if (property) {
        resolvedPropertyId = property.id;
        resolvedTitle = resolvedTitle ?? property.title;
      }
    }

    return { resolvedPropertyId, resolvedTitle };
  }

  async create(dto: CreateInquiryDto) {
    const { resolvedPropertyId, resolvedTitle } = await this.resolvePropertyRef(
      dto.propertyId,
      dto.preferredProperty,
    );

    const parsedVisitDate = this.parseOptionalDate(dto.visitDate, 'visitDate') ?? null;

    const created = await this.prisma.inquiry.create({
      data: {
        name: dto.name.trim(),
        phone: dto.phone.trim(),
        email: dto.email?.trim() || null,
        propertyId: resolvedPropertyId,
        preferredProperty: resolvedTitle,
        message: dto.message?.trim() || null,
        visitDate: parsedVisitDate,
        status: parsedVisitDate ? InquiryStatus.VISIT_SCHEDULED : InquiryStatus.NEW,
      },
      include: INQUIRY_INCLUDE,
    });
    this.invalidateAnalyticsCache();
    return created;
  }

  async createFromAdmin(dto: AdminCreateInquiryDto) {
    const { resolvedPropertyId, resolvedTitle } = await this.resolvePropertyRef(
      dto.propertyId,
      dto.preferredProperty,
    );

    const parsedVisitDate = this.parseOptionalDate(dto.visitDate, 'visitDate') ?? null;
    const parsedFollowUpDate = this.parseOptionalDate(dto.followUpDate, 'followUpDate') ?? null;
    const resolvedStatus =
      dto.status && dto.status !== InquiryStatus.NEW
        ? dto.status
        : parsedVisitDate
          ? InquiryStatus.VISIT_SCHEDULED
          : (dto.status ?? InquiryStatus.NEW);

    const created = await this.prisma.inquiry.create({
      data: {
        name: dto.name.trim(),
        phone: dto.phone.trim(),
        email: dto.email?.trim() || null,
        propertyId: resolvedPropertyId,
        preferredProperty: resolvedTitle,
        unitInterest: dto.unitInterest?.trim() || null,
        source: dto.source?.trim() || 'Walk-in',
        priority: dto.priority ?? 'MEDIUM',
        budgetBdt: typeof dto.budgetBdt === 'number' ? dto.budgetBdt : null,
        status: resolvedStatus,
        assignedAdvisor: dto.assignedAdvisor?.trim() || null,
        followUpDate: parsedFollowUpDate,
        visitDate: parsedVisitDate,
        message: dto.message?.trim() || null,
        adminNotes: dto.adminNotes?.trim() || null,
      },
      include: INQUIRY_INCLUDE,
    });
    this.invalidateAnalyticsCache();
    return created;
  }

  async findAll(query: QueryInquiryDto) {
    const { page = 1, limit = 12, status, search, advisor, priority, source } = query;
    const where: Prisma.InquiryWhereInput = {};

    if (status) {
      where.status = status;
    }
    if (priority) {
      where.priority = priority;
    }
    if (source?.trim()) {
      where.source = { equals: source.trim(), mode: 'insensitive' };
    }
    if (advisor === 'UNASSIGNED') {
      where.assignedAdvisor = null;
    } else if (advisor?.trim()) {
      where.assignedAdvisor = { equals: advisor.trim(), mode: 'insensitive' };
    }
    if (search?.trim()) {
      const term = search.trim();
      where.OR = [
        { name: { contains: term, mode: 'insensitive' } },
        { phone: { contains: term, mode: 'insensitive' } },
        { email: { contains: term, mode: 'insensitive' } },
        { preferredProperty: { contains: term, mode: 'insensitive' } },
        { unitInterest: { contains: term, mode: 'insensitive' } },
        { assignedAdvisor: { contains: term, mode: 'insensitive' } },
        { source: { contains: term, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [items, total, groupedCounts] = await Promise.all([
      this.prisma.inquiry.findMany({
        where,
        include: INQUIRY_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.inquiry.count({ where }),
      this.prisma.inquiry.groupBy({
        by: ['status'],
        _count: { _all: true },
      }),
    ]);

    const countsByStatus: Record<InquiryStatus, number> = {
      NEW: 0,
      VISIT_SCHEDULED: 0,
      NEGOTIATION: 0,
      BOOKED: 0,
      CLOSED: 0,
    };
    for (const row of groupedCounts) {
      countsByStatus[row.status] = row._count._all;
    }

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      counts: {
        ...countsByStatus,
        TOTAL:
          countsByStatus.NEW +
          countsByStatus.VISIT_SCHEDULED +
          countsByStatus.NEGOTIATION +
          countsByStatus.BOOKED +
          countsByStatus.CLOSED,
      },
    };
  }

  async getCrmAnalytics() {
    return this.cache.getOrSet(
      'analytics:crm',
      async () => {
        const [inquiries, properties, invoices] = await Promise.all([
          this.prisma.inquiry.findMany({
            select: {
              id: true,
              name: true,
              phone: true,
              preferredProperty: true,
              unitInterest: true,
              status: true,
              assignedAdvisor: true,
              visitDate: true,
              followUpDate: true,
              budgetBdt: true,
              property: {
                select: { id: true, title: true, slug: true },
              },
            },
            orderBy: { createdAt: 'desc' },
          }),
          this.prisma.property.findMany({
            select: {
              id: true,
              title: true,
              location: true,
              status: true,
              type: true,
              isFeatured: true,
              units: {
                select: { status: true },
              },
            },
            orderBy: { createdAt: 'desc' },
          }),
          this.prisma.invoice.findMany({
            select: {
              totalBdt: true,
              paidBdt: true,
              status: true,
            },
          }),
        ]);

        return buildCrmAnalytics(inquiries, properties, invoices);
      },
      15_000,
    );
  }

  async findOne(id: string) {
    const inquiry = await this.prisma.inquiry.findUnique({
      where: { id },
      include: {
        property: {
          select: { id: true, title: true, slug: true, location: true },
        },
        invoices: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    if (!inquiry) {
      throw new NotFoundException(`Inquiry "${id}" not found.`);
    }

    const activeInvoiceWithUnit = inquiry.invoices.find(
      (inv) => inv.status !== InvoiceStatus.CANCELLED && Boolean(inv.unitCode?.trim()),
    );
    const candidateCode =
      activeInvoiceWithUnit?.unitCode?.trim() ||
      inquiry.unitInterest?.split('•')[0]?.trim() ||
      '';

    let allocatedUnit = null;
    if (inquiry.propertyId && candidateCode) {
      allocatedUnit = await this.prisma.propertyUnit.findFirst({
        where: {
          propertyId: inquiry.propertyId,
          unitCode: { equals: candidateCode, mode: 'insensitive' },
        },
      });
      if (!allocatedUnit && candidateCode.toLowerCase().startsWith('plot ')) {
        const stripped = candidateCode.slice(5).trim();
        if (stripped) {
          allocatedUnit = await this.prisma.propertyUnit.findFirst({
            where: {
              propertyId: inquiry.propertyId,
              unitCode: { equals: stripped, mode: 'insensitive' },
            },
          });
        }
      }
    }

    return {
      ...inquiry,
      allocatedUnit,
    };
  }

  async updateStatus(id: string, dto: UpdateInquiryStatusDto) {
    const existing = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Inquiry "${id}" not found.`);
    }

    const data: Prisma.InquiryUpdateInput = {};
    if (dto.name !== undefined && dto.name.trim()) data.name = dto.name.trim();
    if (dto.phone !== undefined && dto.phone.trim()) data.phone = dto.phone.trim();
    if (dto.email !== undefined) data.email = dto.email.trim() || null;
    if (dto.unitInterest !== undefined) data.unitInterest = dto.unitInterest.trim() || null;
    if (dto.source !== undefined && dto.source.trim()) data.source = dto.source.trim();
    if (dto.priority !== undefined) data.priority = dto.priority;
    if (dto.budgetBdt !== undefined) data.budgetBdt = dto.budgetBdt;
    if (dto.status !== undefined) data.status = dto.status;
    if (dto.message !== undefined) data.message = dto.message.trim() || null;
    if (dto.adminNotes !== undefined) data.adminNotes = dto.adminNotes.trim() || null;
    if (dto.assignedAdvisor !== undefined) {
      data.assignedAdvisor = dto.assignedAdvisor.trim() || null;
    }

    const followUp = this.parseOptionalDate(dto.followUpDate, 'followUpDate');
    if (followUp !== undefined) data.followUpDate = followUp;

    const visit = this.parseOptionalDate(dto.visitDate, 'visitDate');
    if (visit !== undefined) {
      data.visitDate = visit;
      if (visit && dto.status === undefined && existing.status === InquiryStatus.NEW) {
        data.status = InquiryStatus.VISIT_SCHEDULED;
      }
    }

    if (dto.propertyId !== undefined) {
      if (!dto.propertyId.trim()) {
        data.property = { disconnect: true };
        if (dto.preferredProperty !== undefined) {
          data.preferredProperty = dto.preferredProperty.trim() || null;
        }
      } else {
        const { resolvedPropertyId, resolvedTitle } = await this.resolvePropertyRef(
          dto.propertyId,
          dto.preferredProperty,
        );
        if (resolvedPropertyId) {
          data.property = { connect: { id: resolvedPropertyId } };
        }
        data.preferredProperty = resolvedTitle;
      }
    } else if (dto.preferredProperty !== undefined) {
      data.preferredProperty = dto.preferredProperty.trim() || null;
    }

    const updated = await this.prisma.inquiry.update({
      where: { id },
      data,
      include: INQUIRY_INCLUDE,
    });
    this.invalidateAnalyticsCache();
    return updated;
  }

  async remove(id: string) {
    const existing = await this.prisma.inquiry.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Inquiry "${id}" not found.`);
    }
    await this.prisma.inquiry.delete({ where: { id } });
    this.invalidateAnalyticsCache();
    return { id, deleted: true };
  }
}
