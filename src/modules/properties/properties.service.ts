import { Injectable, NotFoundException } from '@nestjs/common';
import { MemoryCacheService } from '../../common/cache/memory-cache.module';
import { Prisma } from '../../generated/prisma/client';
import { slugify } from '../../common/utils/slugify.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateConstructionMilestoneDto } from './dto/create-construction-milestone.dto';
import { CreatePropertyDto } from './dto/create-property.dto';
import { CreatePropertyUnitDto } from './dto/create-property-unit.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { UpdateConstructionMilestoneDto } from './dto/update-construction-milestone.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { UpdatePropertyUnitDto } from './dto/update-property-unit.dto';

@Injectable()
export class PropertiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: MemoryCacheService,
  ) {}

  private invalidatePropertiesCache(): void {
    this.cache.invalidatePrefix('properties:');
  }

  private async resolvePropertyMeta(identifier: string) {
    const property = await this.prisma.property.findFirst({
      where: {
        OR: [{ slug: identifier }, { id: identifier }],
      },
      select: {
        id: true,
        slug: true,
        isFeatured: true,
        type: true,
        location: true,
        status: true,
        pricePerSqft: true,
      },
    });
    if (!property) {
      throw new NotFoundException(`Property "${identifier}" not found.`);
    }
    return property;
  }

  async findAll(query: QueryPropertyDto) {
    const { page = 1, limit = 12, status, type, location, search, isFeatured } = query;
    const cacheKey = `properties:list:${JSON.stringify({ page, limit, status, type, location, search, isFeatured })}`;

    return this.cache.getOrSet(cacheKey, async () => {
      const where: Prisma.PropertyWhereInput = {};

      if (status) where.status = status;
      if (type) where.type = type;
      if (location) {
        where.location = { contains: location.trim(), mode: 'insensitive' };
      }
      if (typeof isFeatured === 'boolean') {
        where.isFeatured = isFeatured;
      }
      if (search?.trim()) {
        const term = search.trim();
        where.OR = [
          { title: { contains: term, mode: 'insensitive' } },
          { location: { contains: term, mode: 'insensitive' } },
          { address: { contains: term, mode: 'insensitive' } },
          { description: { contains: term, mode: 'insensitive' } },
        ];
      }

      const skip = (page - 1) * limit;
      const [items, total] = await Promise.all([
        this.prisma.property.findMany({
          where,
          orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
          skip,
          take: limit,
        }),
        this.prisma.property.count({ where }),
      ]);

      return {
        items,
        meta: {
          total,
          page,
          limit,
          totalPages: Math.max(1, Math.ceil(total / limit)),
        },
      };
    });
  }

  async findFeatured() {
    return this.cache.getOrSet('properties:featured', () =>
      this.prisma.property.findMany({
        where: { isFeatured: true },
        orderBy: { createdAt: 'desc' },
        take: 6,
      }),
    );
  }

  async findLocations(): Promise<string[]> {
    return this.cache.getOrSet('properties:locations', async () => {
      const rows = await this.prisma.property.findMany({
        select: { location: true },
        distinct: ['location'],
        orderBy: { location: 'asc' },
      });
      return rows.map((row) => row.location);
    });
  }

  async findBySlugOrId(identifier: string) {
    return this.cache.getOrSet(`properties:detail:${identifier}`, async () => {
      const property = await this.prisma.property.findFirst({
        where: {
          OR: [{ slug: identifier }, { id: identifier }],
        },
        include: {
          units: {
            orderBy: [{ floorNumber: 'desc' }, { unitCode: 'asc' }],
          },
          constructionMilestones: {
            orderBy: { phaseOrder: 'asc' },
          },
        },
      });
      if (!property) {
        throw new NotFoundException(`Property "${identifier}" not found.`);
      }
      return property;
    });
  }

  private async ensureUniqueSlug(baseText: string, excludeId?: string): Promise<string> {
    const baseSlug = slugify(baseText) || `property-${Date.now()}`;
    let candidate = baseSlug;
    let suffix = 1;

    while (true) {
      const existing = await this.prisma.property.findFirst({
        where: {
          slug: candidate,
          ...(excludeId ? { NOT: { id: excludeId } } : {}),
        },
        select: { id: true },
      });
      if (!existing) return candidate;
      suffix += 1;
      candidate = `${baseSlug}-${suffix}`;
    }
  }

  async create(dto: CreatePropertyDto) {
    const slug = await this.ensureUniqueSlug(dto.slug?.trim() || dto.title);
    const created = await this.prisma.property.create({
      data: {
        title: dto.title,
        slug,
        status: dto.status,
        type: dto.type,
        location: dto.location,
        address: dto.address,
        pricePerSqft: dto.pricePerSqft ?? null,
        priceLabel: dto.priceLabel,
        landArea: dto.landArea,
        totalFloors: dto.totalFloors,
        flatSize: dto.flatSize,
        bedrooms: dto.bedrooms ?? null,
        bathrooms: dto.bathrooms ?? null,
        handoverDate: dto.handoverDate,
        description: dto.description,
        highlights: dto.highlights ?? [],
        exteriorImages: dto.exteriorImages ?? [],
        interiorImages: dto.interiorImages ?? [],
        floorPlanImage: dto.floorPlanImage,
        mapEmbedUrl: dto.mapEmbedUrl,
        latitude: dto.latitude ?? null,
        longitude: dto.longitude ?? null,
        brochureUrl: dto.brochureUrl,
        isFeatured: dto.isFeatured ?? false,
      },
    });
    this.invalidatePropertiesCache();
    return created;
  }

  async update(id: string, dto: UpdatePropertyDto) {
    const existing = await this.resolvePropertyMeta(id);
    const data: Prisma.PropertyUpdateInput = { ...dto };
    if (dto.slug) {
      data.slug = await this.ensureUniqueSlug(dto.slug, existing.id);
    }
    const updated = await this.prisma.property.update({
      where: { id: existing.id },
      data,
    });
    this.invalidatePropertiesCache();
    return updated;
  }

  async toggleFeatured(id: string) {
    const existing = await this.resolvePropertyMeta(id);
    const updated = await this.prisma.property.update({
      where: { id: existing.id },
      data: { isFeatured: !existing.isFeatured },
    });
    this.invalidatePropertiesCache();
    return updated;
  }

  async remove(id: string) {
    const existing = await this.resolvePropertyMeta(id);
    await this.prisma.property.delete({ where: { id: existing.id } });
    this.invalidatePropertiesCache();
    return { id: existing.id, deleted: true };
  }

  async getUnitsForProperty(identifier: string) {
    return this.cache.getOrSet(`properties:units:${identifier}`, async () => {
      const property = await this.resolvePropertyMeta(identifier);
      const units = await this.prisma.propertyUnit.findMany({
        where: { propertyId: property.id },
        orderBy: [{ floorNumber: 'desc' }, { unitCode: 'asc' }],
      });

      const summary = {
        total: units.length,
        available: units.filter((u) => u.status === 'AVAILABLE').length,
        reserved: units.filter((u) => u.status === 'RESERVED').length,
        sold: units.filter((u) => u.status === 'SOLD').length,
      };

      return { units, summary };
    });
  }

  async createUnit(propertyId: string, dto: CreatePropertyUnitDto) {
    const property = await this.resolvePropertyMeta(propertyId);
    const created = await this.prisma.propertyUnit.create({
      data: {
        propertyId: property.id,
        floorNumber: dto.floorNumber,
        floorLabel: dto.floorLabel,
        unitCode: dto.unitCode.trim(),
        unitType: dto.unitType,
        sizeSqft: dto.sizeSqft,
        sizeLabel: dto.sizeLabel,
        facing: dto.facing,
        bedrooms: dto.bedrooms ?? null,
        bathrooms: dto.bathrooms ?? null,
        parkingBays: dto.parkingBays ?? 2,
        pricePerSqft: dto.pricePerSqft ?? null,
        totalPriceBdt: dto.totalPriceBdt ?? null,
        priceLabel: dto.priceLabel,
        status: dto.status ?? 'AVAILABLE',
        notes: dto.notes ?? null,
      },
    });
    this.invalidatePropertiesCache();
    return created;
  }

  async updateUnit(propertyId: string, unitId: string, dto: UpdatePropertyUnitDto) {
    const property = await this.resolvePropertyMeta(propertyId);
    const existing = await this.prisma.propertyUnit.findFirst({
      where: { id: unitId, propertyId: property.id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Unit "${unitId}" not found for property "${property.id}".`);
    }
    const updated = await this.prisma.propertyUnit.update({
      where: { id: existing.id },
      data: {
        ...dto,
        ...(dto.unitCode ? { unitCode: dto.unitCode.trim() } : {}),
      },
    });
    this.invalidatePropertiesCache();
    return updated;
  }

  async removeUnit(propertyId: string, unitId: string) {
    const property = await this.resolvePropertyMeta(propertyId);
    const existing = await this.prisma.propertyUnit.findFirst({
      where: { id: unitId, propertyId: property.id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException(`Unit "${unitId}" not found for property "${property.id}".`);
    }
    await this.prisma.propertyUnit.delete({ where: { id: existing.id } });
    this.invalidatePropertiesCache();
    return { id: existing.id, deleted: true };
  }

  async getProgressForProperty(identifier: string) {
    return this.cache.getOrSet(`properties:progress:${identifier}`, async () => {
      const property = await this.resolvePropertyMeta(identifier);
      const milestones = await this.prisma.constructionMilestone.findMany({
        where: { propertyId: property.id },
        orderBy: { phaseOrder: 'asc' },
      });
      const overallPercentage =
        milestones.length > 0
          ? Math.round(
              milestones.reduce((sum, item) => sum + item.percentage, 0) / milestones.length,
            )
          : 0;
      return { milestones, overallPercentage };
    });
  }

  async createMilestone(propertyId: string, dto: CreateConstructionMilestoneDto) {
    const property = await this.resolvePropertyMeta(propertyId);
    const created = await this.prisma.constructionMilestone.create({
      data: {
        propertyId: property.id,
        phaseOrder: dto.phaseOrder,
        phaseName: dto.phaseName.trim(),
        percentage: dto.percentage,
        statusLabel: dto.statusLabel.trim(),
        updateDate: dto.updateDate.trim(),
        summary: dto.summary.trim(),
        imageUrl: dto.imageUrl?.trim() || null,
      },
    });
    this.invalidatePropertiesCache();
    return created;
  }

  async updateMilestone(
    propertyId: string,
    milestoneId: string,
    dto: UpdateConstructionMilestoneDto,
  ) {
    const property = await this.resolvePropertyMeta(propertyId);
    const existing = await this.prisma.constructionMilestone.findFirst({
      where: { id: milestoneId, propertyId: property.id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException(
        `Construction milestone "${milestoneId}" not found for property "${property.id}".`,
      );
    }
    const updated = await this.prisma.constructionMilestone.update({
      where: { id: existing.id },
      data: {
        ...dto,
        ...(dto.phaseName ? { phaseName: dto.phaseName.trim() } : {}),
        ...(dto.statusLabel ? { statusLabel: dto.statusLabel.trim() } : {}),
        ...(dto.updateDate ? { updateDate: dto.updateDate.trim() } : {}),
        ...(dto.summary ? { summary: dto.summary.trim() } : {}),
      },
    });
    this.invalidatePropertiesCache();
    return updated;
  }

  async removeMilestone(propertyId: string, milestoneId: string) {
    const property = await this.resolvePropertyMeta(propertyId);
    const existing = await this.prisma.constructionMilestone.findFirst({
      where: { id: milestoneId, propertyId: property.id },
      select: { id: true },
    });
    if (!existing) {
      throw new NotFoundException(
        `Construction milestone "${milestoneId}" not found for property "${property.id}".`,
      );
    }
    await this.prisma.constructionMilestone.delete({ where: { id: existing.id } });
    this.invalidatePropertiesCache();
    return { id: existing.id, deleted: true };
  }

  async findRelated(identifier: string, limit = 3) {
    return this.cache.getOrSet(`properties:related:${identifier}:${limit}`, async () => {
      const current = await this.resolvePropertyMeta(identifier);
      const candidates = await this.prisma.property.findMany({
        where: { NOT: { id: current.id } },
        orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      });

      const scored = candidates.map((candidate) => {
        let score = 0;
        if (candidate.type === current.type) score += 50;
        if (candidate.location.toLowerCase() === current.location.toLowerCase()) score += 25;
        if (candidate.status === current.status) score += 15;
        if (
          current.pricePerSqft &&
          candidate.pricePerSqft &&
          Math.abs(candidate.pricePerSqft - current.pricePerSqft) / current.pricePerSqft <= 0.25
        ) {
          score += 10;
        }
        if (candidate.isFeatured) score += 5;
        return { candidate, score };
      });

      return scored
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((entry) => entry.candidate);
    });
  }
}
