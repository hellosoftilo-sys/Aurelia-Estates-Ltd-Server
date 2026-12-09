import { Property, PrismaClient, PropertyType, UnitStatus } from '../src/generated/prisma/client';

interface SeedUnitInput {
  floorNumber: number;
  floorLabel: string;
  unitCode: string;
  unitType: string;
  sizeSqft: number;
  sizeLabel: string;
  facing: string;
  bedrooms: number | null;
  bathrooms: number | null;
  parkingBays: number;
  pricePerSqft: number | null;
  totalPriceBdt: number | null;
  priceLabel: string;
  status: UnitStatus;
  notes: string | null;
}

function formatCrore(totalBdt: number): string {
  return `BDT ${(totalBdt / 10000000).toFixed(2)} Crore`;
}

function floorLabelFor(n: number): string {
  const suffix = n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th';
  return `${n}${suffix} Floor`;
}

function buildUnitsForProperty(property: Property): SeedUnitInput[] {
  const baseRate = property.pricePerSqft ?? 28000;

  if (property.type === PropertyType.PLOT) {
    const blocks = [
      { n: 3, label: 'Lakefront Promenade (Block A)', count: 4, kathas: 7.5, facing: 'North-East Lake View' },
      { n: 2, label: 'Central Boulevard (Block B)', count: 4, kathas: 5, facing: 'South Avenue' },
      { n: 1, label: 'Clubhouse Enclave (Block C)', count: 4, kathas: 5, facing: 'East Corner' },
    ];
    const units: SeedUnitInput[] = [];
    const statuses: UnitStatus[] = ['AVAILABLE', 'RESERVED', 'SOLD', 'AVAILABLE'];
    blocks.forEach((b, bIdx) => {
      for (let i = 1; i <= b.count; i++) {
        const sqft = Math.round(b.kathas * 720);
        const ratePerKatha = property.slug.includes('purbachal') ? 15500000 : 13500000;
        const total = Math.round(b.kathas * ratePerKatha * (bIdx === 0 ? 1.08 : 1));
        const st = statuses[(bIdx + i) % statuses.length];
        units.push({
          floorNumber: b.n,
          floorLabel: b.label,
          unitCode: `P-${b.n}0${i}`,
          unitType: `${b.kathas} Katha Villa Plot`,
          sizeSqft: sqft,
          sizeLabel: `${b.kathas} Katha (${sqft.toLocaleString('en-US')} Sqft)`,
          facing: b.facing,
          bedrooms: null,
          bathrooms: null,
          parkingBays: 0,
          pricePerSqft: null,
          totalPriceBdt: total,
          priceLabel: formatCrore(total),
          status: st,
          notes: st === 'AVAILABLE' ? 'Clear RAJUK mutation title with boundary demarcation.' : null,
        });
      }
    });
    return units;
  }

  if (property.type === PropertyType.COMMERCIAL) {
    const floors = property.slug.includes('meridian') ? [12, 11, 10, 9, 8, 7, 6, 5] : [10, 9, 8, 7, 6, 5, 4, 3];
    const units: SeedUnitInput[] = [];
    floors.forEach((fl, idx) => {
      const plates = idx % 2 === 0 ? ['A', 'B'] : ['Full Plate'];
      plates.forEach((p, pIdx) => {
        const sqft = p === 'Full Plate' ? 6400 : 3200;
        const rate = baseRate + fl * 250;
        const total = sqft * rate;
        const status: UnitStatus =
          idx < 2 ? 'AVAILABLE' : idx === 2 || (idx === 3 && pIdx === 0) ? 'RESERVED' : 'SOLD';
        units.push({
          floorNumber: fl,
          floorLabel: floorLabelFor(fl),
          unitCode: p === 'Full Plate' ? `L${fl}-FULL` : `L${fl}-${p}`,
          unitType: p === 'Full Plate' ? 'Full Executive Floor Plate' : 'Half Executive Wing',
          sizeSqft: sqft,
          sizeLabel: `${sqft.toLocaleString('en-US')} Sqft`,
          facing: pIdx === 0 ? 'Avenue Front (East)' : 'South Panorama',
          bedrooms: null,
          bathrooms: p === 'Full Plate' ? 6 : 3,
          parkingBays: p === 'Full Plate' ? 6 : 3,
          pricePerSqft: rate,
          totalPriceBdt: total,
          priceLabel: formatCrore(total),
          status,
          notes: status === 'AVAILABLE' ? 'Column-free executive slab with raised smart flooring.' : null,
        });
      });
    });
    return units;
  }

  const isSingleUnitTower =
    property.slug.includes('gulshan-north') || property.slug.includes('baridhara');

  if (isSingleUnitTower) {
    const floors = property.slug.includes('baridhara') ? [9, 8, 7, 6, 5, 4, 3, 2, 1] : [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3];
    const baseSqft = property.slug.includes('baridhara') ? 5100 : 4150;
    return floors.map((fl, idx) => {
      const isPenthouse = idx === 0;
      const sqft = isPenthouse ? baseSqft + 350 : baseSqft;
      const rate = baseRate + fl * 350;
      const total = sqft * rate;
      let status: UnitStatus = 'AVAILABLE';
      if (idx === 1 || idx === 4 || idx === 6 || idx >= 8) status = 'SOLD';
      else if (idx === 2 || idx === 5) status = 'RESERVED';

      return {
        floorNumber: fl,
        floorLabel: isPenthouse ? `${floorLabelFor(fl)} (Sky Penthouse)` : floorLabelFor(fl),
        unitCode: `${fl}A`,
        unitType: isPenthouse ? 'Signature Sky Penthouse' : 'Single-Floor Sky Residence',
        sizeSqft: sqft,
        sizeLabel: `${sqft.toLocaleString('en-US')} Sqft`,
        facing: '360° Open Corner (South-East Primary)',
        bedrooms: property.bedrooms ?? 4,
        bathrooms: property.bathrooms ?? 5,
        parkingBays: isPenthouse ? 4 : 3,
        pricePerSqft: rate,
        totalPriceBdt: total,
        priceLabel: formatCrore(total),
        status,
        notes: isPenthouse
          ? 'Includes private rooftop terrace deck and biometric dual-lift lobby.'
          : 'Private elevator foyer with wrap-around sky veranda.',
      };
    });
  }

  const floors = [10, 9, 8, 7, 6, 5, 4, 3, 2];
  const unitSizeA = property.slug.includes('banani') ? 3350 : property.slug.includes('dhanmondi') ? 3150 : 2850;
  const unitSizeB = unitSizeA - 280;
  const units: SeedUnitInput[] = [];

  floors.forEach((fl, idx) => {
    [
      { code: `${fl}A`, size: unitSizeA, facing: 'South-East (Park/Lake Front)', beds: property.bedrooms ?? 4 },
      { code: `${fl}B`, size: unitSizeB, facing: 'South-West (Garden View)', beds: Math.max(3, (property.bedrooms ?? 4) - 1) },
    ].forEach((side, sIdx) => {
      const rate = baseRate + fl * 200;
      const total = side.size * rate;
      let status: UnitStatus = 'AVAILABLE';
      if (property.status === 'COMPLETED') {
        status = idx <= 1 || (idx === 2 && sIdx === 0) ? 'AVAILABLE' : idx === 3 ? 'RESERVED' : 'SOLD';
      } else {
        status = (idx + sIdx) % 4 === 0 ? 'SOLD' : (idx + sIdx) % 3 === 0 ? 'RESERVED' : 'AVAILABLE';
      }

      units.push({
        floorNumber: fl,
        floorLabel: floorLabelFor(fl),
        unitCode: side.code,
        unitType: sIdx === 0 ? 'Signature Corner Suite' : 'Executive Residence',
        sizeSqft: side.size,
        sizeLabel: `${side.size.toLocaleString('en-US')} Sqft`,
        facing: side.facing,
        bedrooms: side.beds,
        bathrooms: property.bathrooms ?? 4,
        parkingBays: 2,
        pricePerSqft: rate,
        totalPriceBdt: total,
        priceLabel: formatCrore(total),
        status,
        notes: status === 'AVAILABLE' ? 'Eligible for flexible milestone & partner bank financing.' : null,
      });
    });
  });

  return units;
}

export async function seedPropertyUnits(prisma: PrismaClient, properties: Property[]): Promise<number> {
  let count = 0;
  for (const property of properties) {
    const units = buildUnitsForProperty(property);
    for (const unit of units) {
      await prisma.propertyUnit.upsert({
        where: {
          propertyId_unitCode: {
            propertyId: property.id,
            unitCode: unit.unitCode,
          },
        },
        update: unit,
        create: {
          ...unit,
          propertyId: property.id,
        },
      });
      count += 1;
    }
  }
  return count;
}
