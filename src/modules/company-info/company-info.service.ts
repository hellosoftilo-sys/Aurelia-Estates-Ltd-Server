import { Injectable } from '@nestjs/common';
import { MemoryCacheService } from '../../common/cache/memory-cache.module';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateCompanyInfoDto } from './dto/update-company-info.dto';

const DEFAULT_COMPANY_INFO = {
  id: 'default',
  companyName: 'Aurelia Estates Ltd.',
  tagline: 'Timeless Architecture in Dhaka’s Finest Neighbourhoods',
  aboutSummary:
    'Aurelia Estates Ltd. is a premier luxury real estate developer crafting bespoke residences, private enclaves, and flagship commercial landmarks across Gulshan, Banani, Baridhara, and Dhanmondi.',
  mission:
    'To deliver enduring architectural spaces built to international seismic and sustainability standards while honoring transparent handover commitments.',
  vision:
    'To set the benchmark for understated luxury living and responsible urban development across Bangladesh.',
  rehabMembershipNo: 'REHAB-MEM-1482',
  rajukEnlistmentNo: 'RAJUK/DEV/2008/0419',
  yearsOfExperience: 18,
  completedProjects: 42,
  ongoingProjects: 11,
  happyFamilies: 1450,
  phone: '+880 1711-004820',
  whatsappNumber: '8801711004820',
  email: 'concierge@aureliaestates.com',
  officeAddress: 'Aurelia House, Road 71, Gulshan-2, Dhaka 1212, Bangladesh',
  officeHours: 'Saturday – Thursday: 9:30 AM – 6:30 PM',
  mapEmbedUrl:
    'https://maps.google.com/maps?q=Gulshan%202%20Dhaka%201212&t=&z=15&ie=UTF8&iwloc=&output=embed',
  latitude: 23.7946,
  longitude: 90.4144,
};

@Injectable()
export class CompanyInfoService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: MemoryCacheService,
  ) {}

  async getInfo() {
    return this.cache.getOrSet(
      'company:info',
      async () => {
        const info = await this.prisma.companyInfo.findUnique({
          where: { id: 'default' },
        });
        return info ?? DEFAULT_COMPANY_INFO;
      },
      300_000,
    );
  }

  async updateInfo(dto: UpdateCompanyInfoDto) {
    const updated = await this.prisma.companyInfo.upsert({
      where: { id: 'default' },
      update: dto,
      create: {
        ...DEFAULT_COMPANY_INFO,
        ...dto,
      },
    });
    this.cache.invalidatePrefix('company:');
    return updated;
  }
}
