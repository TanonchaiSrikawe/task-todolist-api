import { IsArray, ArrayMinSize, IsInt, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAssigneeDto {
  @ApiProperty({
    description: 'ID of the sub-item to assign users to',
    example: 1,
    minimum: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  task_item_sub_id!: number;

  @ApiProperty({
    description: 'Array of user IDs to be assigned to the sub-item',
    example: [1, 2, 3],
    type: 'array',
    items: {
      type: 'integer',
      minimum: 1,
    },
  })
  @IsArray()
  @ArrayMinSize(1)
  @Type(() => Number)
  @IsInt({ each: true })
  @Min(1, { each: true })
  task_user_id!: number[];
}
