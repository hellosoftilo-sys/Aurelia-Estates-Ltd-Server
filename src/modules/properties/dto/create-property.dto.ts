import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PropertyStatus, PropertyType } from '../../../generated/prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePropertyDto {
  @ApiProperty({ example: 'The Aurelia Crest — Gulshan North' })
  @IsString()
  @MinLength(3)
  title!: string;

  @ApiPropertyOptional({ example: 'the-aurelia-crest-gulshan-north' })
  @IsOptional()
  @IsString()
  slug?: string;

  @ApiProperty({ enum: PropertyStatus })
  @IsEnum(PropertyStatus)
  status!: PropertyStatus;

  @ApiProperty({ enum: PropertyType })
  @IsEnum(PropertyType)
  type!: PropertyType;

  @ApiProperty({ example: 'Gulshan' })
  @IsString()
  @MinLength(2)
  location!: string;

  @ApiProperty({ example: 'Plot 14, Road 84, Gulshan-2, Dhaka 1212' })
  @IsString()
  @MinLength(4)
  address!: string;

  @ApiPropertyOptional({ example: 32500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pricePerSqft?: number | null;

  @ApiProperty({ example: 'BDT 32,500 / Sqft' })
  @IsString()
  @MinLength(2)
  priceLabel!: string;

  @ApiProperty({ example: '18.5 Katha' })
  @IsString()
  landArea!: string;

  @ApiProperty({ example: 'G + 14 (Triple Basement)' })
  @IsString()
  totalFloors!: string;

  @ApiProperty({ example: '3,850 – 4,400 Sqft' })
  @IsString()
  flatSize!: string;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bedrooms?: number | null;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  bathrooms?: number | null;

  @ApiProperty({ example: 'December 2027' })
  @IsString()
  handoverDate!: string;

  @ApiProperty({ example: 'Bespoke single-unit-per-floor luxury residences.' })
  @IsString()
  @MinLength(10)
  description!: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  highlights?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  exteriorImages?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  interiorImages?: string[];

  @ApiProperty({ example: '/images/floorplan-sample.svg' })
  @IsString()
  floorPlanImage!: string;

  @ApiProperty({ example: 'https://maps.google.com/maps?q=Gulshan%20Dhaka&output=embed' })
  @IsString()
  mapEmbedUrl!: string;

  @ApiPropertyOptional({ example: 23.7985 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number | null;

  @ApiPropertyOptional({ example: 90.4158 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number | null;

  @ApiProperty({ example: '/brochures/aurelia-brochure-sample.pdf' })
  @IsString()
  brochureUrl!: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  isFeatured?: boolean;
}
