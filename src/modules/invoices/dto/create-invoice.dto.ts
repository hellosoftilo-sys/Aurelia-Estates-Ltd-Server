import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { InvoiceStatus } from '../../../generated/prisma/client';

export class InvoiceLineItemDto {
  @ApiProperty({ example: 'Booking Money — Unit 12A' })
  @IsString()
  @MinLength(1)
  description!: string;

  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  quantity!: number;

  @ApiProperty({ example: 5000000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  unitPrice!: number;
}

export class CreateInvoiceDto {
  @ApiPropertyOptional({ example: 'INV-2026-0006' })
  @IsOptional()
  @IsString()
  invoiceNumber?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  inquiryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  propertyId?: string;

  @ApiProperty({ example: 'Tariq Mahmood' })
  @IsString()
  @MinLength(2)
  clientName!: string;

  @ApiProperty({ example: '+880 1712-883410' })
  @IsString()
  @MinLength(6)
  clientPhone!: string;

  @ApiPropertyOptional({ example: 'tariq@example.com' })
  @IsOptional()
  @IsString()
  clientEmail?: string;

  @ApiPropertyOptional({ example: 'Road 71, Gulshan-2, Dhaka' })
  @IsOptional()
  @IsString()
  clientAddress?: string;

  @ApiProperty({ example: 'The Aurelia Crest — Gulshan North' })
  @IsString()
  @MinLength(2)
  projectTitle!: string;

  @ApiPropertyOptional({ example: '12A' })
  @IsOptional()
  @IsString()
  unitCode?: string;

  @ApiPropertyOptional({ example: '2026-12-09' })
  @IsOptional()
  @IsString()
  issueDate?: string;

  @ApiProperty({ example: '2026-12-24' })
  @IsString()
  dueDate!: string;

  @ApiProperty({ type: [InvoiceLineItemDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => InvoiceLineItemDto)
  items!: InvoiceLineItemDto[];

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  discountBdt?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  taxPercent?: number;

  @ApiPropertyOptional({ example: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  paidBdt?: number;

  @ApiPropertyOptional({ enum: InvoiceStatus, default: InvoiceStatus.SENT })
  @IsOptional()
  @IsEnum(InvoiceStatus)
  status?: InvoiceStatus;

  @ApiPropertyOptional({ example: 'Pay Order / Cheque' })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({ example: 'SCB-PO-102941' })
  @IsOptional()
  @IsString()
  paymentRef?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  markUnitSold?: boolean;
}
