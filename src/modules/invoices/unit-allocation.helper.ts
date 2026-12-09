import {
  InquiryStatus,
  InvoiceStatus,
  Prisma,
  UnitStatus,
} from '../../generated/prisma/client';
import type { PrismaService } from '../../prisma/prisma.service';

export interface SyncAllocationParams {
  propertyId: string | null;
  unitCode: string | null;
  inquiryId: string | null;
  markUnitSold?: boolean;
}

/**
 * Automatically synchronizes a PropertyUnit's availability (`AVAILABLE` <-> `RESERVED` -> `SOLD`)
 * and advances the linked CRM lead stage based on active invoices and payments.
 */
export async function syncUnitAndLeadAllocation(
  prisma: PrismaService,
  params: SyncAllocationParams,
): Promise<void> {
  const code = params.unitCode?.trim();
  if (!params.propertyId || !code) return;

  let unit = await prisma.propertyUnit.findFirst({
    where: {
      propertyId: params.propertyId,
      unitCode: { equals: code, mode: 'insensitive' },
    },
  });

  if (!unit && code.toLowerCase().startsWith('plot ')) {
    const stripped = code.slice(5).trim();
    if (stripped) {
      unit = await prisma.propertyUnit.findFirst({
        where: {
          propertyId: params.propertyId,
          unitCode: { equals: stripped, mode: 'insensitive' },
        },
      });
    }
  }

  if (!unit) return;

  const activeInvoices = await prisma.invoice.findMany({
    where: {
      propertyId: params.propertyId,
      unitCode: { equals: unit.unitCode, mode: 'insensitive' },
      status: { notIn: [InvoiceStatus.CANCELLED, InvoiceStatus.DRAFT] },
    },
    select: { totalBdt: true, paidBdt: true },
  });

  const totalBilled = activeInvoices.reduce((sum, inv) => sum + inv.totalBdt, 0);
  const totalPaid = activeInvoices.reduce((sum, inv) => sum + inv.paidBdt, 0);

  let nextUnitStatus: UnitStatus = unit.status;

  if (activeInvoices.length === 0) {
    if (unit.status === UnitStatus.RESERVED) {
      nextUnitStatus = UnitStatus.AVAILABLE;
    }
  } else {
    const targetUnitPrice =
      unit.totalPriceBdt && unit.totalPriceBdt > 0 ? unit.totalPriceBdt : totalBilled;
    const isFullSettlement =
      Boolean(params.markUnitSold) ||
      (totalPaid > 0 && targetUnitPrice > 0 && totalPaid >= targetUnitPrice * 0.98);
    nextUnitStatus = isFullSettlement ? UnitStatus.SOLD : UnitStatus.RESERVED;
  }

  if (unit.status !== nextUnitStatus) {
    await prisma.propertyUnit.update({
      where: { id: unit.id },
      data: { status: nextUnitStatus },
    });
  }

  if (!params.inquiryId) return;

  const inquiry = await prisma.inquiry.findUnique({
    where: { id: params.inquiryId },
    select: { id: true, status: true, propertyId: true, budgetBdt: true },
  });
  if (!inquiry) return;

  const inquiryData: Prisma.InquiryUpdateInput = {
    unitInterest: `${unit.unitCode} • ${unit.sizeLabel}`,
  };

  if (!inquiry.propertyId) {
    inquiryData.property = { connect: { id: params.propertyId } };
  }
  if (!inquiry.budgetBdt && unit.totalPriceBdt) {
    inquiryData.budgetBdt = unit.totalPriceBdt;
  }

  if (nextUnitStatus === UnitStatus.SOLD && inquiry.status !== InquiryStatus.CLOSED) {
    inquiryData.status = InquiryStatus.CLOSED;
  } else if (
    totalPaid > 0 &&
    (inquiry.status === InquiryStatus.NEW ||
      inquiry.status === InquiryStatus.VISIT_SCHEDULED ||
      inquiry.status === InquiryStatus.NEGOTIATION)
  ) {
    inquiryData.status = InquiryStatus.BOOKED;
  }

  await prisma.inquiry.update({
    where: { id: inquiry.id },
    data: inquiryData,
  });
}
