import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { AdminCreateInquiryDto } from './dto/admin-create-inquiry.dto';
import { CreateInquiryDto } from './dto/create-inquiry.dto';
import { QueryInquiryDto } from './dto/query-inquiry.dto';
import { UpdateInquiryStatusDto } from './dto/update-inquiry-status.dto';
import { InquiriesService } from './inquiries.service';

@ApiTags('Inquiries')
@Controller('inquiries')
export class InquiriesController {
  constructor(private readonly inquiriesService: InquiriesService) {}

  @Public()
  @Post()
  @ApiOperation({ summary: 'Submit a new property inquiry or visit request' })
  create(@Body() dto: CreateInquiryDto) {
    return this.inquiriesService.create(dto);
  }

  @ApiBearerAuth()
  @Post('admin')
  @ApiOperation({ summary: 'Create a lead manually from Admin CRM' })
  createFromAdmin(@Body() dto: AdminCreateInquiryDto) {
    return this.inquiriesService.createFromAdmin(dto);
  }

  @ApiBearerAuth()
  @Get()
  @ApiOperation({ summary: 'List inquiries with filters and status counts (Admin)' })
  findAll(@Query() query: QueryInquiryDto) {
    return this.inquiriesService.findAll(query);
  }

  @ApiBearerAuth()
  @Get('analytics')
  @ApiOperation({ summary: 'Get CRM sales pipeline, revenue and inventory analytics (Admin)' })
  getAnalytics() {
    return this.inquiriesService.getCrmAnalytics();
  }

  @ApiBearerAuth()
  @Get(':id')
  @ApiOperation({ summary: 'Get single lead with linked property and invoices (Admin)' })
  findOne(@Param('id') id: string) {
    return this.inquiriesService.findOne(id);
  }

  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Update inquiry CRM fields, stage, advisor, follow-up and notes (Admin)' })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateInquiryStatusDto) {
    return this.inquiriesService.updateStatus(id, dto);
  }

  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Delete an inquiry (Admin)' })
  remove(@Param('id') id: string) {
    return this.inquiriesService.remove(id);
  }
}
