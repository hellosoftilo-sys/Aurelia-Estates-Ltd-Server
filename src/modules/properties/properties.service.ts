import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '../../generated/prisma/client';
import { slugify } from '../../common/utils/slugify.util';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePropertyDto } from './dto/create-property.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';

@Injectable()
export class PropertiesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: QueryPropertyDto) {
    const { page = 1, limit = 12, status, type, location, search, isFeatured } = query;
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
  }

  async findFeatured() {
    return this.prisma.property.findMany({
      where: { isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    });
  }

  async findLocations(): Promise<string[]> {
    const rows = await this.prisma.property.findMany({
      select: { location: true },
      distinct: ['location'],
      orderBy: { location: 'asc' },
    });
    return rows.map((row) => row.location);
  }

  async findBySlugOrId(identifier: string) {
    const property = await this.prisma.property.findFirst({
      where: {
        OR: [{ slug: identifier }, { id: identifier }],
      },
    });
    if (!property) {
      throw new NotFoundException(`Property "${identifier}" not found.`);
    }
    return property;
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
    return this.prisma.property.create({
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
  }

  async update(id: string, dto: UpdatePropertyDto) {
    await this.findBySlugOrId(id);
    const data: Prisma.PropertyUpdateInput = { ...dto };
    if (dto.slug) {
      data.slug = await this.ensureUniqueSlug(dto.slug, id);
    }
    return this.prisma.property.update({
      where: { id },
      data,
    });
  }

  async toggleFeatured(id: string) {
    const existing = await this.findBySlugOrId(id);
    return this.prisma.property.update({
      where: { id: existing.id },
      data: { isFeatured: !existing.isFeatured },
    });
  }

  async remove(id: string) {
    const existing = await this.findBySlugOrId(id);
    await this.prisma.property.delete({ where: { id: existing.id } });
    return { id: existing.id, deleted: true };
  }
}
