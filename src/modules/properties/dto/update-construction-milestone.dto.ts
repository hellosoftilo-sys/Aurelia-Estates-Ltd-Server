import { PartialType } from '@nestjs/swagger';
import { CreateConstructionMilestoneDto } from './create-construction-milestone.dto';

export class UpdateConstructionMilestoneDto extends PartialType(
  CreateConstructionMilestoneDto,
) {}
