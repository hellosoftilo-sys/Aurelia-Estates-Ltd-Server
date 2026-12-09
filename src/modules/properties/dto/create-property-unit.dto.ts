import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { UnitStatus } from '../../../generated/prisma/client';

export class CreatePropertyUnitDto {
  @ApiProperty({ example: 12 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  floorNumber!: number;

  @ApiProperty({ example: '12th Floor' })
  @IsString()
  @MinLength(1)
  floorLabel!: string;

  @ApiProperty({ example: '12A' })
  @IsString()
  @MinLength(1)
  unitCode!: string;

  @ApiProperty({ example: 'Single-Floor Sky Residence' })
  @IsString()
  @MinLength(2)
  unitType!: string;

  @ApiProperty({ example: 4150 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  sizeSqft!: number;

  @ApiProperty({ example: '4,150 Sqft' })
  @IsString()
  @MinLength(2)
  sizeLabel!: string;

  @ApiProperty({ example: 'South-East (Park Front)' })
  @IsString()
  @MinLength(2)
  facing!: string;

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

  @ApiPropertyOptional({ example: 3, default: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  parkingBays?: number;

  @ApiPropertyOptional({ example: 35000 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pricePerSqft?: number | null;

  @ApiPropertyOptional({ example: 145250000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  totalPriceBdt?: number | null;

  @ApiProperty({ example: 'BDT 14.53 Crore' })
  @IsString()
  @MinLength(2)
  priceLabel!: string;

  @ApiPropertyOptional({ enum: UnitStatus, default: UnitStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(UnitStatus)
  status?: UnitStatus;

  @ApiPropertyOptional({ example: 'Private elevator foyer with wrap-around sky veranda.' })
  @IsOptional()
  @IsString()
  notes?: string | null;
}
