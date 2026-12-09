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
import { CreateConstructionMilestoneDto } from './dto/create-construction-milestone.dto';
import { CreatePropertyDto } from './dto/create-property.dto';
import { CreatePropertyUnitDto } from './dto/create-property-unit.dto';
import { QueryPropertyDto } from './dto/query-property.dto';
import { UpdateConstructionMilestoneDto } from './dto/update-construction-milestone.dto';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { UpdatePropertyUnitDto } from './dto/update-property-unit.dto';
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
  @Get(':slug/units')
  @ApiOperation({ summary: 'Get floor-by-floor unit availability matrix for a property' })
  findUnits(@Param('slug') slug: string) {
    return this.propertiesService.getUnitsForProperty(slug);
  }

  @Public()
  @Get(':slug/progress')
  @ApiOperation({ summary: 'Get construction progress timeline for a property' })
  findProgress(@Param('slug') slug: string) {
    return this.propertiesService.getProgressForProperty(slug);
  }

  @Public()
  @Get(':slug/related')
  @ApiOperation({ summary: 'Get top 3 relevant and same-category properties' })
  findRelated(@Param('slug') slug: string) {
    return this.propertiesService.findRelated(slug, 3);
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

  @ApiBearerAuth()
  @Post(':id/units')
  @ApiOperation({ summary: 'Add a floor unit to a property (Admin)' })
  createUnit(@Param('id') id: string, @Body() dto: CreatePropertyUnitDto) {
    return this.propertiesService.createUnit(id, dto);
  }

  @ApiBearerAuth()
  @Patch(':id/units/:unitId')
  @ApiOperation({ summary: 'Update unit status or specs (Admin)' })
  updateUnit(
    @Param('id') id: string,
    @Param('unitId') unitId: string,
    @Body() dto: UpdatePropertyUnitDto,
  ) {
    return this.propertiesService.updateUnit(id, unitId, dto);
  }

  @ApiBearerAuth()
  @Delete(':id/units/:unitId')
  @ApiOperation({ summary: 'Remove a unit from a property (Admin)' })
  removeUnit(@Param('id') id: string, @Param('unitId') unitId: string) {
    return this.propertiesService.removeUnit(id, unitId);
  }

  @ApiBearerAuth()
  @Post(':id/progress')
  @ApiOperation({ summary: 'Add a construction progress phase (Admin)' })
  createMilestone(
    @Param('id') id: string,
    @Body() dto: CreateConstructionMilestoneDto,
  ) {
    return this.propertiesService.createMilestone(id, dto);
  }

  @ApiBearerAuth()
  @Patch(':id/progress/:milestoneId')
  @ApiOperation({ summary: 'Update a construction progress phase (Admin)' })
  updateMilestone(
    @Param('id') id: string,
    @Param('milestoneId') milestoneId: string,
    @Body() dto: UpdateConstructionMilestoneDto,
  ) {
    return this.propertiesService.updateMilestone(id, milestoneId, dto);
  }

  @ApiBearerAuth()
  @Delete(':id/progress/:milestoneId')
  @ApiOperation({ summary: 'Remove a construction progress phase (Admin)' })
  removeMilestone(
    @Param('id') id: string,
    @Param('milestoneId') milestoneId: string,
  ) {
    return this.propertiesService.removeMilestone(id, milestoneId);
  }
}
