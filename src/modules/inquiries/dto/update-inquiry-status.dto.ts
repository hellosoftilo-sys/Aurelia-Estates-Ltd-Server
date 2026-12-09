import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { InquiryStatus } from '../../../generated/prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateInquiryStatusDto {
  @ApiProperty({ enum: InquiryStatus })
  @IsEnum(InquiryStatus)
  status!: InquiryStatus;

  @ApiPropertyOptional({ example: 'Contacted via phone; site tour scheduled.' })
  @IsOptional()
  @IsString()
  adminNotes?: string;
}
