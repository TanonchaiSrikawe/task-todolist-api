import { IsNotEmpty, IsString, IsOptional, IsDateString, IsInt, Min } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateItemSubDto {
  @ApiProperty({
    description: 'ID of the parent item',
    example: 1,
    minimum: 1,
  })
  @IsInt()
  @IsNotEmpty()
  @Min(1)
  task_item_id!: number;

  @ApiProperty({
    description: 'Title of the sub-item',
    example: 'Sub-item title',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  task_item_sub_title!: string;

  @ApiProperty({
    description: 'Detail of the sub-item',
    example: 'Sub-item detail',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  task_item_sub_detail?: string;

  @ApiProperty({
    description: 'Tag for the sub-item',
    example: 'urgent',
  })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsOptional()
  @IsString()
  task_item_sub_tag?: string;

  @ApiProperty({
    description: 'Due date for the sub-item',
    example: '2026-12-31',
    format: 'date-time',
  })
  @Transform(({ value }) => (typeof value === 'string' && value.trim() === '' ? undefined : value))
  @IsDateString()
  @IsOptional()
  task_item_sub_due_date?: Date;

  @IsInt()
  @Min(1)
  @IsOptional()
  task_status_id?: number;
}
