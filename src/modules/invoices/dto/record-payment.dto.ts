import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';

export class RecordPaymentDto {
  @ApiProperty({ example: 2500000 })
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  amountBdt!: number;

  @ApiProperty({ example: 'Bank Transfer' })
  @IsString()
  @MinLength(2)
  paymentMethod!: string;

  @ApiPropertyOptional({ example: 'EBL-RTGS-44901' })
  @IsOptional()
  @IsString()
  paymentRef?: string;

  @ApiPropertyOptional({ example: 'Second tranche cleared.' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  markUnitSold?: boolean;
}
