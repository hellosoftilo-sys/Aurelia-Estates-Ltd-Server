import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsEmail,
  IsEnum,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
} from 'class-validator';
import { InquiryStatus } from '../../../generated/prisma/client';

export class AdminCreateInquiryDto {
  @ApiProperty({ example: 'Tariq Mahmood' })
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ example: '+880 1712-883410' })
  @IsString()
  @MinLength(6)
  phone!: string;

  @ApiPropertyOptional({ example: 'tariq@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  propertyId?: string;

  @ApiPropertyOptional({ example: 'The Aurelia Crest — Gulshan North' })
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

  @ApiPropertyOptional({ enum: ['HIGH', 'MEDIUM', 'LOW'], default: 'MEDIUM' })
  @IsOptional()
  @IsIn(['HIGH', 'MEDIUM', 'LOW'])
  priority?: string;

  @ApiPropertyOptional({ example: 150000000 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  budgetBdt?: number;

  @ApiPropertyOptional({ enum: InquiryStatus, default: InquiryStatus.NEW })
  @IsOptional()
  @IsEnum(InquiryStatus)
  status?: InquiryStatus;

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

  @ApiPropertyOptional({ example: 'Client walked into Gulshan lounge.' })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiPropertyOptional({ example: 'Prefers upper floor south-facing unit.' })
  @IsOptional()
  @IsString()
  adminNotes?: string;
}
