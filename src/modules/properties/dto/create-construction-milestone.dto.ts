import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateConstructionMilestoneDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  phaseOrder!: number;

  @ApiProperty({ example: 'Superstructure RC Frame & Floor Slabs' })
  @IsString()
  @MinLength(2)
  phaseName!: string;

  @ApiProperty({ example: 68, minimum: 0, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  percentage!: number;

  @ApiProperty({ example: 'In Progress' })
  @IsString()
  @MinLength(2)
  statusLabel!: string;

  @ApiProperty({ example: 'December 2026' })
  @IsString()
  @MinLength(2)
  updateDate!: string;

  @ApiProperty({ example: 'Slab casting completed up to 10th floor with QA certification.' })
  @IsString()
  @MinLength(4)
  summary!: string;

  @ApiPropertyOptional({ example: '/images/prop-gulshan-ext.jpg' })
  @IsOptional()
  @IsString()
  imageUrl?: string | null;
}
