import { InvoiceStatus, type PrismaClient } from '../src/generated/prisma/client';

interface InquirySummary {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  propertyId: string | null;
  preferredProperty: string | null;
  unitInterest: string | null;
}

export async function seedInvoices(prisma: PrismaClient, inquiries: InquirySummary[]): Promise<number> {
  const byName = new Map(inquiries.map((inq) => [inq.name, inq]));

  const sampleInvoices = [
    {
      invoiceNumber: 'INV-2026-0001',
      clientKey: 'Brig. Gen. (Retd.) Kamrul Huda',
      clientAddress: 'DOHS Baridhara, Lane 4, House 18, Dhaka 1206',
      unitCode: 'Plot J-09A',
      issueDate: new Date('2026-11-20T08:00:00Z'),
      dueDate: new Date('2026-11-30T08:00:00Z'),
      items: [
        {
          description: 'Allotment & Booking Money — 5 Katha Lakefront Villa Plot',
          quantity: 1,
          unitPrice: 13500000,
          amount: 13500000,
        },
        {
          description: 'RAJUK Mutation & Legal Documentation Fee',
          quantity: 1,
          unitPrice: 350000,
          amount: 350000,
        },
      ],
      discountBdt: 0,
      taxPercent: 0,
      taxAmountBdt: 0,
      subtotalBdt: 13850000,
      totalBdt: 13850000,
      paidBdt: 13850000,
      status: InvoiceStatus.PAID,
      paymentMethod: 'Pay Order / Cheque',
      paymentRef: 'EBL-PO-884210',
      notes: 'Booking & allotment documentation settled in full.',
    },
    {
      invoiceNumber: 'INV-2026-0002',
      clientKey: 'Nordic Apparel Sourcing',
      clientAddress: 'Level 4, Concord Tower, Gulshan-1, Dhaka 1212',
      unitCode: 'L9-FULL',
      issueDate: new Date('2026-12-01T09:00:00Z'),
      dueDate: new Date('2026-12-20T09:00:00Z'),
      items: [
        {
          description: 'Down Payment (15%) — Level 9 Executive Commercial Wing (6,400 Sqft)',
          quantity: 1,
          unitPrice: 35040000,
          amount: 35040000,
        },
        {
          description: 'Reserved Basement Parking Bays (4 Bays)',
          quantity: 4,
          unitPrice: 1200000,
          amount: 4800000,
        },
      ],
      discountBdt: 500000,
      taxPercent: 2,
      taxAmountBdt: 786800,
      subtotalBdt: 39840000,
      totalBdt: 40126800,
      paidBdt: 25000000,
      status: InvoiceStatus.PARTIAL,
      paymentMethod: 'RTGS / BEFTN',
      paymentRef: 'SCB-RTGS-551029',
      notes: 'First tranche received via SCB corporate RTGS. Remaining due before handover.',
    },
    {
      invoiceNumber: 'INV-2026-0003',
      clientKey: 'Engr. Ashraful Alam',
      clientAddress: 'Plot 14, Sector 12, Purbachal New Town, Dhaka',
      unitCode: 'Plot P-12B',
      issueDate: new Date('2026-12-03T10:00:00Z'),
      dueDate: new Date('2026-12-24T10:00:00Z'),
      items: [
        {
          description: 'Token Booking Money — 7.5 Katha Corner Villa Plot',
          quantity: 1,
          unitPrice: 11625000,
          amount: 11625000,
        },
      ],
      discountBdt: 0,
      taxPercent: 0,
      taxAmountBdt: 0,
      subtotalBdt: 11625000,
      totalBdt: 11625000,
      paidBdt: 5000000,
      status: InvoiceStatus.PARTIAL,
      paymentMethod: 'Bank Transfer',
      paymentRef: 'BRAC-NRB-90411',
      notes: 'NRB inward remittance received; balance tranche scheduled.',
    },
    {
      invoiceNumber: 'INV-2026-0004',
      clientKey: 'Farhana Yasmin',
      clientAddress: 'House 22, Road 7, Sector 4, Uttara, Dhaka 1230',
      unitCode: '6A',
      issueDate: new Date('2026-11-28T11:00:00Z'),
      dueDate: new Date('2026-12-12T11:00:00Z'),
      items: [
        {
          description: 'Final Handover & Utility Connection Settlement — Unit 6A (2,380 Sqft)',
          quantity: 1,
          unitPrice: 5640000,
          amount: 5640000,
        },
      ],
      discountBdt: 140000,
      taxPercent: 0,
      taxAmountBdt: 0,
      subtotalBdt: 5640000,
      totalBdt: 5500000,
      paidBdt: 5500000,
      status: InvoiceStatus.PAID,
      paymentMethod: 'Pay Order / Cheque',
      paymentRef: 'BRAC-HL-772190',
      notes: 'Settled via BRAC Bank Home Loan disbursement.',
    },
    {
      invoiceNumber: 'INV-2026-0005',
      clientKey: 'Samira & Tanvir Chowdhury',
      clientAddress: 'Road 12, Block I, Bashundhara R/A, Dhaka 1229',
      unitCode: '6B',
      issueDate: new Date('2026-11-18T08:00:00Z'),
      dueDate: new Date('2026-12-05T08:00:00Z'),
      items: [
        {
          description: 'Reservation Deposit — Courtyard Residence Unit 6B (2,720 Sqft)',
          quantity: 1,
          unitPrice: 3000000,
          amount: 3000000,
        },
      ],
      discountBdt: 0,
      taxPercent: 0,
      taxAmountBdt: 0,
      subtotalBdt: 3000000,
      totalBdt: 3000000,
      paidBdt: 0,
      status: InvoiceStatus.OVERDUE,
      paymentMethod: null,
      paymentRef: null,
      notes: 'Awaiting token transfer upon SCB mortgage sanction letter.',
    },
  ];

  for (const inv of sampleInvoices) {
    const inq = byName.get(inv.clientKey);
    if (!inq) continue;
    await prisma.invoice.upsert({
      where: { invoiceNumber: inv.invoiceNumber },
      update: {
        inquiryId: inq.id,
        propertyId: inq.propertyId,
        clientName: inq.name,
        clientPhone: inq.phone,
        clientEmail: inq.email,
        clientAddress: inv.clientAddress,
        projectTitle: inq.preferredProperty || 'Aurelia Estates Project',
        unitCode: inv.unitCode,
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        items: inv.items,
        subtotalBdt: inv.subtotalBdt,
        discountBdt: inv.discountBdt,
        taxPercent: inv.taxPercent,
        taxAmountBdt: inv.taxAmountBdt,
        totalBdt: inv.totalBdt,
        paidBdt: inv.paidBdt,
        status: inv.status,
        paymentMethod: inv.paymentMethod,
        paymentRef: inv.paymentRef,
        notes: inv.notes,
      },
      create: {
        invoiceNumber: inv.invoiceNumber,
        inquiryId: inq.id,
        propertyId: inq.propertyId,
        clientName: inq.name,
        clientPhone: inq.phone,
        clientEmail: inq.email,
        clientAddress: inv.clientAddress,
        projectTitle: inq.preferredProperty || 'Aurelia Estates Project',
        unitCode: inv.unitCode,
        issueDate: inv.issueDate,
        dueDate: inv.dueDate,
        items: inv.items,
        subtotalBdt: inv.subtotalBdt,
        discountBdt: inv.discountBdt,
        taxPercent: inv.taxPercent,
        taxAmountBdt: inv.taxAmountBdt,
        totalBdt: inv.totalBdt,
        paidBdt: inv.paidBdt,
        status: inv.status,
        paymentMethod: inv.paymentMethod,
        paymentRef: inv.paymentRef,
        notes: inv.notes,
      },
    });
  }

  return sampleInvoices.length;
}
