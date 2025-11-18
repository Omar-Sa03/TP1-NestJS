import { PartialType } from '@nestjs/mapped-types';
import { CreateCvDto } from './create-cv.dto';

/**
 * DTO used when updating an existing CV. All fields are optional and
 * correspond to those defined in CreateCvDto. Omitting a field will
 * leave the existing value unchanged.
 */
export class UpdateCvDto extends PartialType(CreateCvDto) {}