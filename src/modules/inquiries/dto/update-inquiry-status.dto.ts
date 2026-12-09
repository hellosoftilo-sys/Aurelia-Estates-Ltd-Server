import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { InquiryStatus } from '../../../generated/prisma/client';

export class UpdateInquiryStatusDto {
  @ApiPropertyOptional({ example: 'Tariq Mahmood' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: '+880 1712-883410' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'tariq@example.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  propertyId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  preferredProperty?: string;

  @ApiPropertyOptional({ example: '12A • 4,400 Sqft' })
  @IsOptional()
  @IsString()
  unitInterest?: string;

  @ApiPropertyOptional({ example: 'Walk-in' })
  @IsOptional()
  @IsString()
  source?: string;

  @ApiPropertyOptional({ enum: ['HIGH', 'MEDIUM', 'LOW'] })
  @IsOptional()
  @IsIn(['HIGH', 'MEDIUM', 'LOW'])
  priority?: string;

  @ApiPropertyOptional({ example: 150000000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  budgetBdt?: number | null;

  @ApiPropertyOptional({ enum: InquiryStatus })
  @IsOptional()
  @IsEnum(InquiryStatus)
  status?: InquiryStatus;

  @ApiPropertyOptional({ example: 'Contacted via phone; site tour scheduled.' })
  @IsOptional()
  @IsString()
  adminNotes?: string;

  @ApiPropertyOptional({ example: 'Farhan Rahman' })
  @IsOptional()
  @IsString()
  assignedAdvisor?: string;

  @ApiPropertyOptional({ example: '2026-12-16' })
  @IsOptional()
  @IsString()
  followUpDate?: string;

  @ApiPropertyOptional({ example: '2026-12-20' })
  @IsOptional()
  @IsString()
  visitDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  message?: string;
}
