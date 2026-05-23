import { IsNotEmpty, IsString, IsOptional } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateItemDto {
  @ApiProperty({
    description: 'Project title',
    example: 'โปรเจคจัดการงาน',
    minLength: 1,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  task_item_title?: string;

  @ApiProperty({
    description: 'Project detail',
    example: 'รายละเอียดของโปรเจคจัดการงาน',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsOptional()
  task_item_detail?: string;

  @ApiProperty({
    description: 'Project start date',
    example: '2024-01-01',
  })
  @IsOptional()
  task_item_start_date?: Date;

  @ApiProperty({
    description: 'Project status สำหรับอัพเดตสถานะของ Project โดยมีค่าเป็น todo, in_progress หรือ done',
    example: 'done',
  })
  @IsOptional()
  task_item_status?: string;

  @ApiProperty({
    description: 'Project end date',
    example: '2024-12-31',
  })
  @IsOptional()
  task_item_end_date?: Date;
}
