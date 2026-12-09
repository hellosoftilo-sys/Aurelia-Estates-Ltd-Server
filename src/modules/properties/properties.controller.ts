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
import { CreatePropertyDto } from './dto/create-property.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { PropertiesService } from './properties.service';

@ApiTags('Properties')
@Controller('properties')
export class PropertiesController {
  constructor(private readonly propertiesService: PropertiesService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List properties with filtering and pagination' })
  findAll(@Query() query: QueryPropertyDto) {
    return this.propertiesService.findAll(query);
  }

  @Public()
  @Get('featured')
  @ApiOperation({ summary: 'List featured properties' })
  findFeatured() {
    return this.propertiesService.findFeatured();
  }

  @Public()
  @Get('locations')
  @ApiOperation({ summary: 'List distinct property locations' })
  findLocations() {
    return this.propertiesService.findLocations();
  }

  @Public()
  @Get(':slug')
  @ApiOperation({ summary: 'Get property details by slug or ID' })
  findOne(@Param('slug') slug: string) {
    return this.propertiesService.findBySlugOrId(slug);
  }

  @ApiBearerAuth()
  @Post()
  @ApiOperation({ summary: 'Create a new property (Admin)' })
  create(@Body() dto: CreatePropertyDto) {
    return this.propertiesService.create(dto);
  }

  @ApiBearerAuth()
  @Patch(':id')
  @ApiOperation({ summary: 'Update property details (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdatePropertyDto) {
    return this.propertiesService.update(id, dto);
  }

  @ApiBearerAuth()
  @Patch(':id/toggle-featured')
  @ApiOperation({ summary: 'Toggle property featured status (Admin)' })
  toggleFeatured(@Param('id') id: string) {
    return this.propertiesService.toggleFeatured(id);
  }

  @ApiBearerAuth()
  @Delete(':id')
  @ApiOperation({ summary: 'Delete property (Admin)' })
  remove(@Param('id') id: string) {
    return this.propertiesService.remove(id);
  }
}
