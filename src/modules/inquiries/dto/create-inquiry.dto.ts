import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsEmail, IsOptional, IsString, MinLength } from 'class-validator';

export class CreateInquiryDto {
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

  @ApiPropertyOptional({ example: 'Interested in booking a private viewing.' })
  @IsOptional()
  @IsString()
  message?: string;

  @ApiPropertyOptional({ example: '2026-12-20' })
  @IsOptional()
  @IsDateString()
  visitDate?: string;
}
