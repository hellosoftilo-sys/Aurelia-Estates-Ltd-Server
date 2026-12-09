import { PartialType } from '@nestjs/swagger';
import { CreatePropertyUnitDto } from './create-property-unit.dto';

export class UpdatePropertyUnitDto extends PartialType(CreatePropertyUnitDto) {}
