import { Injectable, NotFoundException } from '@nestjs/common';
import { InquiryStatus, Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { QueryInquiryDto } from './dto/query-inquiry.dto';
import { UpdateInquiryStatusDto } from './dto/update-inquiry-status.dto';

@Injectable()
export class InquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateInquiryDto) {
    let resolvedPropertyId: string | null = null;
    let preferredProperty = dto.preferredProperty?.trim() || null;

    if (dto.propertyId) {
      const property = await this.prisma.property.findUnique({
        where: { id: dto.propertyId },
        select: { id: true, title: true },
      });
      if (property) {
        resolvedPropertyId = property.id;
        preferredProperty = preferredProperty ?? property.title;
      }
    }

    return this.prisma.inquiry.create({
      data: {
        name: dto.name.trim(),
        phone: dto.phone.trim(),
        email: dto.email?.trim() || null,
        propertyId: resolvedPropertyId,
        preferredProperty,
        message: dto.message?.trim() || null,
        visitDate: dto.visitDate ? new Date(dto.visitDate) : null,
      },
      include: {
        property: {
          select: { id: true, title: true, slug: true },
        },
      },
    });
  }

  async findAll(query: QueryInquiryDto) {
    const { page = 1, limit = 12, status, search } = query;
    const where: Prisma.InquiryWhereInput = {};

    if (status) {
      where.status = status;
    }
    if (search?.trim()) {
      const term = search.trim();
      where.OR = [
        { name: { contains: term, mode: 'insensitive' } },
        { phone: { contains: term, mode: 'insensitive' } },
        { email: { contains: term, mode: 'insensitive' } },
        { preferredProperty: { contains: term, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [items, total, newCount, contactedCount, closedCount] = await Promise.all([
      this.prisma.inquiry.findMany({
        where,
        include: {
          property: {
            select: { id: true, title: true, slug: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.inquiry.count({ where }),
      this.prisma.inquiry.count({ where: { status: InquiryStatus.NEW } }),
      this.prisma.inquiry.count({ where: { status: InquiryStatus.CONTACTED } }),
      this.prisma.inquiry.count({ where: { status: InquiryStatus.CLOSED } }),
    ]);

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      counts: {
        NEW: newCount,
        CONTACTED: contactedCount,
        CLOSED: closedCount,
        TOTAL: newCount + contactedCount + closedCount,
      },
    };
  }

  async updateStatus(id: string, dto: UpdateInquiryStatusDto) {
    const existing = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Inquiry "${id}" not found.`);
    }

    return this.prisma.inquiry.update({
      where: { id },
      data: {
        status: dto.status,
        ...(dto.adminNotes !== undefined ? { adminNotes: dto.adminNotes } : {}),
      },
      include: {
        property: {
          select: { id: true, title: true, slug: true },
        },
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.inquiry.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Inquiry "${id}" not found.`);
    }
    await this.prisma.inquiry.delete({ where: { id } });
    return { id, deleted: true };
  }
}
