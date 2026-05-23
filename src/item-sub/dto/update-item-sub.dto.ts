import { IsNotEmpty, IsString, IsOptional, Min, IsInt, IsDateString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateItemSubDto {
  @ApiProperty({ description: 'The title of the sub-item', example: 'Sub-item 1' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  task_item_sub_title?: string;

  @ApiProperty({ description: 'The detail of the sub-item', example: 'Detail of sub-item 1' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsOptional()
  task_item_sub_detail?: string;

  @ApiProperty({ description: 'The tag of the sub-item', example: 'Debug' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @IsOptional()
  task_item_sub_tag?: string;

  @ApiProperty({ description: 'The due date of the sub-item', example: '2026-12-31' })
  @IsOptional()
  task_item_sub_due_date?: Date;
}
