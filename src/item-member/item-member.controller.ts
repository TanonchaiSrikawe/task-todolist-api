import { Controller, Get, Post, Body, Delete, Req, BadRequestException } from '@nestjs/common';
import { Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ItemMemberService } from './item-member.service';
import { CreateItemMemberDto } from './dto/create-item-member.dto';
import { AuthGuard } from '@nestjs/passport';
import * as Express from 'express';
import { ApiBody, ApiTags, ApiOperation, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';
import { ErrorService } from 'src/common/custom/handleError';

@ApiTags('ItemMember')
@Controller('member')
export class ItemMemberController extends ErrorService {
  constructor(private readonly itemMemberService: ItemMemberService) {
    super();
  }

  // GET /member/list - แสดงรายชื่อสมาชิกที่อยู่ใน Project นั้นๆ โดยสามารถกรองข้อมูลได้ (ต้องกรอก task_item_id หรือ task_user_id อย่างใดอย่างหนึ่ง)
  @Get('/list')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แสดงรายชื่อสมาชิกที่อยู่ใน Project นั้นๆ',
    description:
      'แสดงรายชื่อสมาชิกที่อยู่ใน Project นั้นๆ โดยสามารถกรองข้อมูลได้ (ต้องกรอก task_item_id หรือ task_user_id อย่างใดอย่างหนึ่ง)',
  })
  @ApiQuery({
    name: 'task_item_id',
    required: false,
    type: String,
    description: `สำหรับกรองข้อมูลผู้ใช้งานที่อยู่ใน Project นั้นๆ โดยระบุ task_item_id ของ Project ที่ต้องการ`,
  })
  @ApiQuery({
    name: 'group_by_role',
    required: false,
    type: String,
    description: `สำหรับจัดรูปแบบข้อมูลตามเงื่อนไขต่างๆ มีดังนี้<br>
    group_by_role=1 จะแสดงผู้ใช้งานโดยจัดกลุ่มตาม Role ของผู้ใช้งานใน Project นั้นๆ<br>
    group_by_role=0 จะแสดงผู้ใช้งานทั้งหมดใน Project นั้นๆ แบบไม่จัดกลุ่ม<br>
    `,
  })
  @ApiQuery({
    name: 'column',
    required: false,
    type: String,
    description: `เลือกคอลัมน์ที่ต้องการแสดงผล ถ้าไม่กรอกจะดึงคอลัมน์ทั้งหมดมาแสดง`,
  })
  @ApiQuery({
    name: 'task_user_id',
    required: false,
    type: String,
    description: `แสดง Project ที่ผู้ใช้งานนั้นๆ อยู่ โดยระบุ task_user_id ของผู้ใช้งานที่ต้องการ`,
  })
  findById(
    @Query('task_item_id') task_item_id: number,
    @Query('task_user_id') task_user_id: number,
    @Query('column') column: string,
    @Query('group_by_role') group_by_role: number,
  ) {
    if (!task_user_id && !task_item_id) {
      this.handleError(new BadRequestException('Provide either task_user_id or task_item_id, but not both'));
    }
    return this.itemMemberService.findByUserId(task_user_id, column, task_item_id, group_by_role);
  }

  // POST /member/add - เพิ่มสมาชิกเข้าไปใน Project โดยต้องระบุ task_item_id และ user ที่ต้องการเพิ่มเข้าไปใน Project นั้นๆ
  @Post('/add')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'เพิ่มสมาชิกเข้าไปใน Project',
    description: 'เพิ่มสมาชิกเข้าไปใน Project โดยต้องระบุ task_item_id และ user ที่ต้องการเพิ่มเข้าไปใน Project นั้นๆ',
  })
  @ApiBody({ type: CreateItemMemberDto })
  create(@Body() data: CreateItemMemberDto, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemMemberService.addMember(data, user_id);
  }

  // DELETE /member/delete - ลบสมาชิกออกจาก Project โดยระบุ task_member_id ที่ต้องการลบ
  @Delete('/delete')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ลบสมาชิกออกจาก Project',
    description: 'ลบสมาชิกออกจาก Project โดยระบุ task_member_id ที่ต้องการลบ',
  })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        task_member_id: {
          type: 'number',
          description: 'ID ของสมาชิกที่ต้องการลบ',
          example: 1,
        },
      },
      required: ['task_member_id'],
    },
  })
  delete(@Body('task_member_id', ParseIntPipe) task_member_id: number, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemMemberService.delete(user_id, task_member_id);
  }
}
