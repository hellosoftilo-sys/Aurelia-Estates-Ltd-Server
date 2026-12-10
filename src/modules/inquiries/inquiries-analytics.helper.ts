import {
  InquiryStatus,
  InvoiceStatus,
  PropertyStatus,
  PropertyType,
  UnitStatus,
} from '../../generated/prisma/client';

interface InquiryRow {
  id: string;
  name: string;
  phone: string;
  preferredProperty: string | null;
  unitInterest: string | null;
  status: InquiryStatus;
  assignedAdvisor: string | null;
  visitDate: Date | null;
  followUpDate: Date | null;
  budgetBdt: number | null;
  property: { id: string; title: string; slug: string } | null;
}

interface PropertyRow {
  id: string;
  title: string;
  location: string;
  status: PropertyStatus;
  type: PropertyType;
  isFeatured: boolean;
  units: Array<{ status: UnitStatus }>;
}

interface InvoiceRow {
  totalBdt: number;
  paidBdt: number;
  status: InvoiceStatus;
}

/**
 * Aggregates CRM sales pipeline metrics, advisor workloads, upcoming follow-ups,
 * billing summary, and cross-portfolio unit inventory availability.
 */
export function buildCrmAnalytics(
  inquiries: InquiryRow[],
  properties: PropertyRow[],
  invoices: InvoiceRow[],
) {
  const pipelineCounts: Record<InquiryStatus | 'TOTAL', number> = {
    NEW: 0,
    VISIT_SCHEDULED: 0,
    NEGOTIATION: 0,
    BOOKED: 0,
    CLOSED: 0,
    TOTAL: inquiries.length,
  };

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  let overdueFollowUps = 0;
  let scheduledVisitsCount = 0;
  let pipelineValueBdt = 0;
  const projectMap = new Map<string, { projectTitle: string; slug: string | null; count: number }>();
  const advisorMap = new Map<string, { advisor: string; total: number; active: number; booked: number }>();

  for (const inq of inquiries) {
    pipelineCounts[inq.status] += 1;

    const isDone = inq.status === InquiryStatus.BOOKED || inq.status === InquiryStatus.CLOSED;
    if (!isDone && typeof inq.budgetBdt === 'number' && inq.budgetBdt > 0) {
      pipelineValueBdt += inq.budgetBdt;
    }
    const primaryReminderDate = inq.visitDate ?? inq.followUpDate;
    if (primaryReminderDate && primaryReminderDate < startOfToday && !isDone) {
      overdueFollowUps += 1;
    }
    if (inq.visitDate && inq.visitDate >= startOfToday && !isDone) {
      scheduledVisitsCount += 1;
    }

    const projectTitle = inq.property?.title || inq.preferredProperty || 'General Consultation';
    const projectKey = inq.property?.slug || projectTitle;
    const prevProject = projectMap.get(projectKey);
    if (prevProject) {
      prevProject.count += 1;
    } else {
      projectMap.set(projectKey, { projectTitle, slug: inq.property?.slug ?? null, count: 1 });
    }

    const advisorName = inq.assignedAdvisor?.trim() || 'Unassigned';
    const prevAdvisor = advisorMap.get(advisorName) ?? {
      advisor: advisorName,
      total: 0,
      active: 0,
      booked: 0,
    };
    prevAdvisor.total += 1;
    if (isDone) {
      prevAdvisor.booked += 1;
    } else {
      prevAdvisor.active += 1;
    }
    advisorMap.set(advisorName, prevAdvisor);
  }

  const conversionRate =
    pipelineCounts.TOTAL > 0
      ? Math.round(((pipelineCounts.BOOKED + pipelineCounts.CLOSED) / pipelineCounts.TOTAL) * 100)
      : 0;

  const leadsByProject = Array.from(projectMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const leadsByAdvisor = Array.from(advisorMap.values()).sort((a, b) => b.total - a.total);

  const upcomingFollowUps = inquiries
    .filter((inq) => Boolean(inq.followUpDate) && inq.status !== InquiryStatus.CLOSED)
    .sort((a, b) => a.followUpDate!.getTime() - b.followUpDate!.getTime())
    .slice(0, 6)
    .map((inq) => ({
      id: inq.id,
      name: inq.name,
      phone: inq.phone,
      status: inq.status,
      assignedAdvisor: inq.assignedAdvisor,
      followUpDate: inq.followUpDate!.toISOString(),
      projectTitle: inq.property?.title || inq.preferredProperty || 'General Consultation',
    }));

  const upcomingVisits = inquiries
    .filter(
      (inq) =>
        inq.status !== InquiryStatus.CLOSED &&
        inq.status !== InquiryStatus.BOOKED &&
        (Boolean(inq.visitDate) || Boolean(inq.followUpDate)),
    )
    .map((inq) => {
      const hasVisit = Boolean(inq.visitDate);
      const scheduledAt = (inq.visitDate ?? inq.followUpDate)!;
      return {
        id: inq.id,
        name: inq.name,
        phone: inq.phone,
        status: inq.status,
        kind: hasVisit ? ('VISIT' as const) : ('FOLLOW_UP' as const),
        scheduledDate: scheduledAt.toISOString(),
        visitDate: inq.visitDate ? inq.visitDate.toISOString() : null,
        followUpDate: inq.followUpDate ? inq.followUpDate.toISOString() : null,
        unitInterest: inq.unitInterest,
        projectTitle: inq.property?.title || inq.preferredProperty || 'General Consultation',
      };
    })
    .sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
    .slice(0, 8);

  let totalUnits = 0;
  let availableUnits = 0;
  let reservedUnits = 0;
  let soldUnits = 0;

  const byProperty = properties.map((prop) => {
    let available = 0;
    let reserved = 0;
    let sold = 0;
    for (const unit of prop.units) {
      if (unit.status === UnitStatus.AVAILABLE) available += 1;
      else if (unit.status === UnitStatus.RESERVED) reserved += 1;
      else if (unit.status === UnitStatus.SOLD) sold += 1;
    }
    const total = prop.units.length;
    totalUnits += total;
    availableUnits += available;
    reservedUnits += reserved;
    soldUnits += sold;

    return {
      propertyId: prop.id,
      title: prop.title,
      location: prop.location,
      status: prop.status,
      type: prop.type,
      total,
      available,
      reserved,
      sold,
    };
  });

  const projectsSummary = {
    total: properties.length,
    featured: properties.filter((p) => p.isFeatured).length,
    ongoing: properties.filter((p) => p.status === PropertyStatus.ONGOING).length,
    upcoming: properties.filter((p) => p.status === PropertyStatus.UPCOMING).length,
    completed: properties.filter((p) => p.status === PropertyStatus.COMPLETED).length,
  };

  let totalBilledBdt = 0;
  let totalCollectedBdt = 0;
  let paidInvoices = 0;
  let overdueInvoices = 0;
  for (const inv of invoices) {
    if (inv.status !== InvoiceStatus.CANCELLED) {
      totalBilledBdt += inv.totalBdt;
      totalCollectedBdt += inv.paidBdt;
    }
    if (inv.status === InvoiceStatus.PAID) paidInvoices += 1;
    if (inv.status === InvoiceStatus.OVERDUE) overdueInvoices += 1;
  }

  return {
    pipelineCounts,
    pipelineValueBdt,
    conversionRate,
    overdueFollowUps,
    scheduledVisitsCount,
    leadsByProject,
    leadsByAdvisor,
    upcomingFollowUps,
    upcomingVisits,
    inventorySummary: {
      totalUnits,
      availableUnits,
      reservedUnits,
      soldUnits,
      byProperty,
    },
    projectsSummary,
    billingSummary: {
      totalBilledBdt,
      totalCollectedBdt,
      totalPendingBdt: Math.max(0, totalBilledBdt - totalCollectedBdt),
      invoiceCount: invoices.length,
      paidInvoices,
      overdueInvoices,
    },
  };
}
