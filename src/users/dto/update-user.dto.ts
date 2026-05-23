import { PartialType } from '@nestjs/mapped-types';
import { CreateUserDto } from './create-user.dto';
import { Transform } from 'class-transformer';

export class UpdateUserDto extends PartialType(CreateUserDto) {
  @Transform(({ value }) => (value === null ? undefined : value))
  task_user_name?: string;

  @Transform(({ value }) => (value === null ? undefined : value))
  task_user_email?: string;
}
