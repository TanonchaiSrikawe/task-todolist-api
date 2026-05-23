import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
    minLength: 1,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  task_user_name!: string;

  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsEmail()
  @IsNotEmpty()
  task_user_email!: string;

  @ApiProperty({
    description: 'User password',
    example: 'P@ssw0rd123',
    minLength: 10,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().replaceAll(' ', '') : value))
  @IsString()
  @IsNotEmpty()
  @MinLength(10, { message: 'รหัสผ่านต้องมีความยาวอย่างน้อย 10 ตัวอักษร' })
  task_user_password!: string;
}
