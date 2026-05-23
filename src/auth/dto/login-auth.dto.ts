import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class LoginAuthDto {
  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  task_user_email!: string;

  @ApiProperty({
    description: 'User password',
    example: 'P@ssw0rd123',
    minLength: 10,
  })
  @IsNotEmpty()
  @MinLength(10, { message: 'รหัสผ่านต้องมีความยาวอย่างน้อย 10 ตัวอักษร' })
  task_user_password!: string;
}
