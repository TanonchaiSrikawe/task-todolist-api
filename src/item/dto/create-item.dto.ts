import { IsNotEmpty, IsString, IsOptional, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateItemDto {
  @ApiProperty({
    description: 'Project title',
    example: 'โปรเจคจัดการงาน',
    minLength: 1,
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  task_item_title!: string;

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
  @IsDateString()
  task_item_start_date?: Date;

  @ApiProperty({
    description: 'Project end date',
    example: '2024-12-31',
  })
  @IsOptional()
  @IsDateString()
  task_item_end_date?: Date;
}
