import { IsNotEmpty, IsArray, ValidateNested, ArrayMinSize, IsEnum, Min, IsInt } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

enum MemberRole {
  owner = 'owner',
  editor = 'editor',
  viewer = 'viewer',
}

class UserMemberDto {
  @ApiProperty({
    description: 'User ID',
    example: 1,
    minimum: 1,
    type: Number,
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  task_user_id!: number;

  @ApiProperty({
    description: 'Member role in the project',
    example: 'owner',
    enum: MemberRole,
  })
  @IsEnum(MemberRole)
  task_member_role!: string;
}

export class CreateItemMemberDto {
  @ApiProperty({
    description: 'Project/Item ID',
    example: 2,
    minimum: 1,
    type: Number,
  })
  @IsNotEmpty()
  @IsInt()
  @Min(1)
  task_item_id!: number;

  @ApiProperty({
    description: 'Array of users to add as members',
    type: [UserMemberDto],
    example: [
      {
        task_user_id: 1,
        task_member_role: 'owner',
      },
    ],
    minItems: 1,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => UserMemberDto)
  user!: UserMemberDto[];
}
