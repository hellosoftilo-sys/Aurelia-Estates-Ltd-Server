import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MemoryCacheService } from '../../common/cache/memory-cache.module';
import { InvoiceStatus, Prisma } from '../../generated/prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateInvoiceDto, type InvoiceLineItemDto } from './dto/create-invoice.dto';
import { QueryInvoiceDto } from './dto/query-invoice.dto';
import { RecordPaymentDto } from './dto/record-payment.dto';
import { UpdateInvoiceDto } from './dto/update-invoice.dto';
import { syncUnitAndLeadAllocation } from './unit-allocation.helper';

const INVOICE_INCLUDE = {
  property: {
    select: { id: true, title: true, slug: true },
  },
  inquiry: {
    select: { id: true, name: true, phone: true, status: true },
  },
} as const;

@Injectable()
export class InvoicesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: MemoryCacheService,
  ) {}

  private invalidateCaches(): void {
    this.cache.invalidatePrefix('properties:');
    this.cache.invalidatePrefix('analytics:');
  }

  private parseDate(value: string | undefined, fallback?: Date): Date {
    if (!value || !value.trim()) {
      if (fallback) return fallback;
      throw new BadRequestException('A valid date is required.');
    }
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) {
      throw new BadRequestException(`Invalid date "${value}".`);
    }
    return parsed;
  }

  private computeTotals(
    items: InvoiceLineItemDto[],
    discountBdt = 0,
    taxPercent = 0,
  ) {
    const normalizedItems = items.map((item) => {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);
      return {
        description: item.description.trim(),
        quantity,
        unitPrice,
        amount: Math.round(quantity * unitPrice),
      };
    });

    const subtotalBdt = normalizedItems.reduce((sum, item) => sum + item.amount, 0);
    const safeDiscount = Math.max(0, Math.min(Number(discountBdt || 0), subtotalBdt));
    const taxable = Math.max(0, subtotalBdt - safeDiscount);
    const safeTaxPercent = Math.max(0, Number(taxPercent || 0));
    const taxAmountBdt = Math.round((taxable * safeTaxPercent) / 100);
    const totalBdt = Math.max(0, taxable + taxAmountBdt);

    return {
      normalizedItems,
      subtotalBdt,
      discountBdt: safeDiscount,
      taxPercent: safeTaxPercent,
      taxAmountBdt,
      totalBdt,
    };
  }

  private resolveStatus(
    requested: InvoiceStatus | undefined,
    totalBdt: number,
    paidBdt: number,
  ): InvoiceStatus {
    if (requested === InvoiceStatus.CANCELLED || requested === InvoiceStatus.DRAFT) {
      return requested;
    }
    if (totalBdt > 0 && paidBdt >= totalBdt) {
      return InvoiceStatus.PAID;
    }
    if (paidBdt > 0 && paidBdt < totalBdt) {
      return InvoiceStatus.PARTIAL;
    }
    return requested ?? InvoiceStatus.SENT;
  }

  private async generateInvoiceNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const prefix = `INV-${year}-`;
    const latest = await this.prisma.invoice.findFirst({
      where: { invoiceNumber: { startsWith: prefix } },
      orderBy: { invoiceNumber: 'desc' },
      select: { invoiceNumber: true },
    });

    let nextSeq = 1;
    if (latest) {
      const suffix = latest.invoiceNumber.slice(prefix.length);
      const parsed = Number.parseInt(suffix, 10);
      if (!Number.isNaN(parsed)) nextSeq = parsed + 1;
    }
    return `${prefix}${String(nextSeq).padStart(4, '0')}`;
  }

  async findAll(query: QueryInvoiceDto) {
    const { page = 1, limit = 25, status, search, inquiryId, propertyId } = query;
    const where: Prisma.InvoiceWhereInput = {};

    if (status) where.status = status;
    if (inquiryId?.trim()) where.inquiryId = inquiryId.trim();
    if (propertyId?.trim()) where.propertyId = propertyId.trim();
    if (search?.trim()) {
      const term = search.trim();
      where.OR = [
        { invoiceNumber: { contains: term, mode: 'insensitive' } },
        { clientName: { contains: term, mode: 'insensitive' } },
        { clientPhone: { contains: term, mode: 'insensitive' } },
        { projectTitle: { contains: term, mode: 'insensitive' } },
        { unitCode: { contains: term, mode: 'insensitive' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [items, total, groupedTotals] = await Promise.all([
      this.prisma.invoice.findMany({
        where,
        include: INVOICE_INCLUDE,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.invoice.count({ where }),
      this.prisma.invoice.groupBy({
        by: ['status'],
        _count: { _all: true },
        _sum: { totalBdt: true, paidBdt: true },
      }),
    ]);

    let totalInvoices = 0;
    let totalBilledBdt = 0;
    let totalCollectedBdt = 0;
    let paidCount = 0;
    let overdueCount = 0;

    for (const row of groupedTotals) {
      totalInvoices += row._count._all;
      if (row.status !== InvoiceStatus.CANCELLED) {
        totalBilledBdt += row._sum.totalBdt ?? 0;
        totalCollectedBdt += row._sum.paidBdt ?? 0;
      }
      if (row.status === InvoiceStatus.PAID) paidCount += row._count._all;
      if (row.status === InvoiceStatus.OVERDUE) overdueCount += row._count._all;
    }

    return {
      items,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      summary: {
        totalInvoices,
        totalBilledBdt,
        totalCollectedBdt,
        totalPendingBdt: Math.max(0, totalBilledBdt - totalCollectedBdt),
        paidCount,
        overdueCount,
      },
    };
  }

  async findOne(id: string) {
    const invoice = await this.prisma.invoice.findUnique({
      where: { id },
      include: INVOICE_INCLUDE,
    });
    if (!invoice) {
      throw new NotFoundException(`Invoice "${id}" not found.`);
    }
    return invoice;
  }

  async create(dto: CreateInvoiceDto) {
    const invoiceNumber = dto.invoiceNumber?.trim() || (await this.generateInvoiceNumber());
    const existingNumber = await this.prisma.invoice.findUnique({
      where: { invoiceNumber },
      select: { id: true },
    });
    if (existingNumber) {
      throw new ConflictException(`Invoice number "${invoiceNumber}" already exists.`);
    }

    const totals = this.computeTotals(dto.items, dto.discountBdt, dto.taxPercent);
    const paidBdt = Math.max(0, Number(dto.paidBdt ?? 0));
    const status = this.resolveStatus(dto.status, totals.totalBdt, paidBdt);

    const created = await this.prisma.invoice.create({
      data: {
        invoiceNumber,
        inquiryId: dto.inquiryId?.trim() || null,
        propertyId: dto.propertyId?.trim() || null,
        clientName: dto.clientName.trim(),
        clientPhone: dto.clientPhone.trim(),
        clientEmail: dto.clientEmail?.trim() || null,
        clientAddress: dto.clientAddress?.trim() || null,
        projectTitle: dto.projectTitle.trim(),
        unitCode: dto.unitCode?.trim() || null,
        issueDate: this.parseDate(dto.issueDate, new Date()),
        dueDate: this.parseDate(dto.dueDate),
        items: totals.normalizedItems as unknown as Prisma.InputJsonValue,
        subtotalBdt: totals.subtotalBdt,
        discountBdt: totals.discountBdt,
        taxPercent: totals.taxPercent,
        taxAmountBdt: totals.taxAmountBdt,
        totalBdt: totals.totalBdt,
        paidBdt,
        status,
        paymentMethod: dto.paymentMethod?.trim() || null,
        paymentRef: dto.paymentRef?.trim() || null,
        notes: dto.notes?.trim() || null,
      },
      include: INVOICE_INCLUDE,
    });

    await syncUnitAndLeadAllocation(this.prisma, {
      propertyId: created.propertyId,
      unitCode: created.unitCode,
      inquiryId: created.inquiryId,
      markUnitSold: dto.markUnitSold,
    });
    this.invalidateCaches();

    return created;
  }

  async update(id: string, dto: UpdateInvoiceDto) {
    const existing = await this.prisma.invoice.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Invoice "${id}" not found.`);
    }

    const itemsSource =
      dto.items ?? (existing.items as unknown as InvoiceLineItemDto[]);
    const totals = this.computeTotals(
      itemsSource,
      dto.discountBdt ?? existing.discountBdt,
      dto.taxPercent ?? existing.taxPercent,
    );
    const paidBdt = Math.max(0, Number(dto.paidBdt ?? existing.paidBdt));
    const status = this.resolveStatus(dto.status ?? existing.status, totals.totalBdt, paidBdt);

    const data: Prisma.InvoiceUpdateInput = {
      items: totals.normalizedItems as unknown as Prisma.InputJsonValue,
      subtotalBdt: totals.subtotalBdt,
      discountBdt: totals.discountBdt,
      taxPercent: totals.taxPercent,
      taxAmountBdt: totals.taxAmountBdt,
      totalBdt: totals.totalBdt,
      paidBdt,
      status,
    };

    if (dto.clientName !== undefined) data.clientName = dto.clientName.trim();
    if (dto.clientPhone !== undefined) data.clientPhone = dto.clientPhone.trim();
    if (dto.clientEmail !== undefined) data.clientEmail = dto.clientEmail.trim() || null;
    if (dto.clientAddress !== undefined) data.clientAddress = dto.clientAddress.trim() || null;
    if (dto.projectTitle !== undefined) data.projectTitle = dto.projectTitle.trim();
    if (dto.unitCode !== undefined) data.unitCode = dto.unitCode.trim() || null;
    if (dto.issueDate !== undefined) data.issueDate = this.parseDate(dto.issueDate);
    if (dto.dueDate !== undefined) data.dueDate = this.parseDate(dto.dueDate);
    if (dto.paymentMethod !== undefined) data.paymentMethod = dto.paymentMethod.trim() || null;
    if (dto.paymentRef !== undefined) data.paymentRef = dto.paymentRef.trim() || null;
    if (dto.notes !== undefined) data.notes = dto.notes.trim() || null;

    if (dto.propertyId !== undefined) {
      data.property = dto.propertyId.trim()
        ? { connect: { id: dto.propertyId.trim() } }
        : { disconnect: true };
    }
    if (dto.inquiryId !== undefined) {
      data.inquiry = dto.inquiryId.trim()
        ? { connect: { id: dto.inquiryId.trim() } }
        : { disconnect: true };
    }

    const updated = await this.prisma.invoice.update({
      where: { id },
      data,
      include: INVOICE_INCLUDE,
    });

    if (existing.propertyId !== updated.propertyId || existing.unitCode !== updated.unitCode) {
      await syncUnitAndLeadAllocation(this.prisma, {
        propertyId: existing.propertyId,
        unitCode: existing.unitCode,
        inquiryId: null,
      });
    }

    await syncUnitAndLeadAllocation(this.prisma, {
      propertyId: updated.propertyId,
      unitCode: updated.unitCode,
      inquiryId: updated.inquiryId,
      markUnitSold: dto.markUnitSold,
    });
    this.invalidateCaches();

    return updated;
  }

  async recordPayment(id: string, dto: RecordPaymentDto) {
    const existing = await this.prisma.invoice.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Invoice "${id}" not found.`);
    }

    const nextPaid = existing.paidBdt + Number(dto.amountBdt);
    const nextStatus =
      nextPaid >= existing.totalBdt ? InvoiceStatus.PAID : InvoiceStatus.PARTIAL;

    const updated = await this.prisma.invoice.update({
      where: { id },
      data: {
        paidBdt: nextPaid,
        status: nextStatus,
        paymentMethod: dto.paymentMethod.trim(),
        paymentRef: dto.paymentRef?.trim() || existing.paymentRef,
        notes: dto.notes?.trim() ? dto.notes.trim() : existing.notes,
      },
      include: INVOICE_INCLUDE,
    });

    await syncUnitAndLeadAllocation(this.prisma, {
      propertyId: updated.propertyId,
      unitCode: updated.unitCode,
      inquiryId: updated.inquiryId,
      markUnitSold: dto.markUnitSold,
    });
    this.invalidateCaches();

    return updated;
  }

  async remove(id: string) {
    const existing = await this.prisma.invoice.findUnique({ where: { id } });
    if (!existing) {
      throw new NotFoundException(`Invoice "${id}" not found.`);
    }
    await this.prisma.invoice.delete({ where: { id } });
    await syncUnitAndLeadAllocation(this.prisma, {
      propertyId: existing.propertyId,
      unitCode: existing.unitCode,
      inquiryId: existing.inquiryId,
    });
    this.invalidateCaches();
    return { id, deleted: true };
  }
}
