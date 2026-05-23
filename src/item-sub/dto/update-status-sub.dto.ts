import { IsNotEmpty, Min, IsInt } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateStatusSubDto {
  @ApiProperty({
    description: 'Status ID to update',
    example: 2,
  })
  @IsInt()
  @Min(1)
  @IsNotEmpty()
  task_status_id!: number;
}
