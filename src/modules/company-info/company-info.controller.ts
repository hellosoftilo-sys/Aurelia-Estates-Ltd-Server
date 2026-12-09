import { Body, Controller, Get, Patch } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../../common/decorators/public.decorator';
import { CompanyInfoService } from './company-info.service';
import { UpdateCompanyInfoDto } from './dto/update-company-info.dto';

@ApiTags('Company Info')
@Controller('company-info')
export class CompanyInfoController {
  constructor(private readonly companyInfoService: CompanyInfoService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get company profile, stats, and REHAB/RAJUK credentials' })
  getInfo() {
    return this.companyInfoService.getInfo();
  }

  @ApiBearerAuth()
  @Patch()
  @ApiOperation({ summary: 'Update company profile information (Admin)' })
  updateInfo(@Body() dto: UpdateCompanyInfoDto) {
    return this.companyInfoService.updateInfo(dto);
  }
}
