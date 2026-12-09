import { ApiPropertyOptional } from '@nestjs/swagger';
import { InquiryStatus } from '../../../generated/prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { PaginationQueryDto } from '../../../common/dto/pagination-query.dto';

export class QueryInquiryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: InquiryStatus })
  @IsOptional()
  @IsEnum(InquiryStatus)
  status?: InquiryStatus;

  @ApiPropertyOptional({ example: 'Tariq' })
  @IsOptional()
  @IsString()
  search?: string;
}
