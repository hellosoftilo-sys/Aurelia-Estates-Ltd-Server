import { Property, PrismaClient, PropertyStatus, PropertyType } from '../src/generated/prisma/client';

interface SeedMilestoneInput {
  phaseOrder: number;
  phaseName: string;
  percentage: number;
  statusLabel: string;
  updateDate: string;
  summary: string;
  imageUrl: string | null;
}

function buildProgressForProperty(property: Property): SeedMilestoneInput[] {
  const cover = property.exteriorImages[0] ?? '/images/prop-gulshan-ext.jpg';
  const interior = property.interiorImages[0] ?? '/images/prop-gulshan-int.jpg';
  const isPlot = property.type === PropertyType.PLOT;

  const phaseNames = isPlot
    ? [
        'RAJUK Layout Approval & Land Mutation',
        'Earth Filling & Plot Demarcation',
        'Internal Cobblestone Roads & Drainage',
        'Underground Utilities & Fiber Network',
        'Lakeside Clubhouse & Handover',
      ]
    : [
        'Soil Testing, RAJUK Plan & Mobilization',
        'Deep Piling & Basement Substructure',
        'Superstructure RC Frame & Floor Slabs',
        'Facade Glazing, MEP & Elevators',
        'Interior Finishes & Occupancy Clearance',
      ];

  if (property.status === PropertyStatus.COMPLETED) {
    const dates = ['Q1 2023', 'Q3 2023', 'Q2 2024', 'Q1 2025', 'Completed'];
    return phaseNames.map((name, idx) => ({
      phaseOrder: idx + 1,
      phaseName: name,
      percentage: 100,
      statusLabel: 'Completed',
      updateDate: dates[idx],
      summary:
        idx === 4
          ? 'Final quality audit, RAJUK occupancy clearance, and utility handovers completed on schedule.'
          : `${name} passed BNBC 2020 engineering & QA inspection at 100% completion.`,
      imageUrl: idx === 4 ? interior : idx === 2 ? cover : null,
    }));
  }

  if (property.status === PropertyStatus.UPCOMING) {
    const pcts = [100, 35, 0, 0, 0];
    const labels = ['Completed', 'In Progress', 'Scheduled', 'Scheduled', 'Scheduled'];
    const dates = ['November 2026', 'January 2027', 'Q2 2027', 'Q1 2028', property.handoverDate];
    return phaseNames.map((name, idx) => ({
      phaseOrder: idx + 1,
      phaseName: name,
      percentage: pcts[idx],
      statusLabel: labels[idx],
      updateDate: dates[idx],
      summary:
        idx === 0
          ? 'Statutory RAJUK & architectural design approvals finalized; site boundary secured.'
          : idx === 1
            ? 'Geotechnical bore-log verification and initial site mobilization currently underway.'
            : `Scheduled milestone targeting ${dates[idx]} per master construction schedule.`,
      imageUrl: idx <= 1 ? cover : null,
    }));
  }

  // ONGOING — vary slightly by slug for realism
  const isAdvanced = property.slug.includes('baridhara') || property.slug.includes('atelier');
  const pcts = isAdvanced ? [100, 100, 85, 45, 10] : [100, 100, 68, 25, 0];
  const labels = pcts.map((p) => (p === 100 ? 'Completed' : p > 0 ? 'In Progress' : 'Scheduled'));
  const dates = ['Q1 2026', 'Q3 2026', 'December 2026', 'Q2 2027', property.handoverDate];

  return phaseNames.map((name, idx) => ({
    phaseOrder: idx + 1,
    phaseName: name,
    percentage: pcts[idx],
    statusLabel: labels[idx],
    updateDate: dates[idx],
    summary:
      pcts[idx] === 100
        ? `${name} verified complete with 5,500+ PSI concrete cylinder test certifications.`
        : pcts[idx] > 0
          ? `Active site work at ${pcts[idx]}% completion — precision formwork, MEP rough-ins, and quality checks on track.`
          : `Planned phase scheduled ahead of ${property.handoverDate} handover target.`,
    imageUrl: idx === 2 ? cover : idx === 3 ? interior : null,
  }));
}

export async function seedConstructionMilestones(
  prisma: PrismaClient,
  properties: Property[],
): Promise<number> {
  let count = 0;
  for (const property of properties) {
    const milestones = buildProgressForProperty(property);
    for (const ms of milestones) {
      await prisma.constructionMilestone.upsert({
        where: {
          propertyId_phaseOrder: {
            propertyId: property.id,
            phaseOrder: ms.phaseOrder,
          },
        },
        update: ms,
        create: {
          ...ms,
          propertyId: property.id,
        },
      });
      count += 1;
    }
  }
  return count;
}
