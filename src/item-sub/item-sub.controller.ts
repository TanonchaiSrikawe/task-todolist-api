import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req, BadRequestException } from '@nestjs/common';
import { ParseIntPipe } from '@nestjs/common';
import { ItemSubService } from './item-sub.service';
import { CreateItemSubDto } from './dto/create-item-sub.dto';
import { UpdateItemSubDto } from './dto/update-item-sub.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UpdateStatusSubDto } from './dto/update-status-sub.dto';
import { CreateAssigneeDto } from './dto/create-assignee.dto';
import { ErrorService } from 'src/common/custom/handleError';
import { ApiBody, ApiTags, ApiOperation, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('ItemSub')
@Controller('itemsub')
export class ItemSubController extends ErrorService {
  constructor(private readonly itemSubService: ItemSubService) {
    super();
  }

  // GET /itemsub/list - ดึงรายการ Task ตาม task_item_id
  @Get('/list')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แสดงรายการ Task ย่อยทั้งหมดใน Project ตาม task_item_id',
    description: 'แสดงรายการ Task ย่อยทั้งหมดที่อยู่ภายใต้ Task หลัก (task_item_id) ที่ระบุ',
  })
  @ApiQuery({
    name: 'task_item_id',
    required: true,
    type: String,
    description: ``,
  })
  @ApiQuery({
    name: 'filters',
    required: false,
    type: String,
    description: `สำหรับกรองข้อมูลผู้ใช้งานตามเงื่อนไขต่างๆ มีดังนี้<br>
    1.item_sub_assignee_user_id={task_user_id} ค้นหา Task ที่ผู้ใช้งานที่มี ID เป็น 1 เป็น Assignee (***สามารถค้นหาแบบหลายคนได้ เช่น 1|2)<br>
    2.task_item_sub_due_date=2026-12-01_2026-12-31 ค้นหางานตามช่วงวันที่<br>
    3.task_status_id={status_id} ค้นหางานตามสถานะ (***สามารถค้นหาแบบหลายสถานะได้ เช่น 1|2)<br>
    4.task_item_sub_tag=bug ค้นหางานตามแท็ก<br>
    สามารถค้นหาแบบ Multiple filters ได้ เช่น<br>
    item_sub_assignee_user_id=1|2&task_item_sub_due_date=2026-12-01_2026-12-31&task_status_id=1|2&task_item_sub_tag=bug
    `,
  })
  findAll(@Req() req: Express.Request, @Query('task_item_id', ParseIntPipe) task_item_id: number, @Query('filters') filters?: string) {
    let user_id: number = req?.user?.['user_id'];
    if (!task_item_id) {
      this.handleError(new BadRequestException('task_item_id is required'), 'task_item_id is required');
    }
    return this.itemSubService.findAll(task_item_id, user_id, filters);
  }

  // POST /itemsub/add - เพิ่มรายการ Task
  @Post('/add')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'เพิ่มรายการ Task ย่อยใหม่ใน Project',
    description: 'เพิ่มรายการ Task ย่อยใหม่ที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ',
  })
  @ApiBody({ type: CreateItemSubDto })
  addItemSub(@Body() data: CreateItemSubDto, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemSubService.addItemSub(data, user_id);
  }

  // PUT /itemsub/edit/{id} - แก้ไขรายการ Task
  @Put('/edit/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แก้ไขรายการ Task ย่อยใน Project',
    description: 'แก้ไขรายละเอียดของ Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ',
  })
  @ApiBody({ type: UpdateItemSubDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateItemSubDto: UpdateItemSubDto, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemSubService.editItem(id, updateItemSubDto, user_id);
  }

  // PUT /itemsub/editstatus/{id} - แก้ไขสถานะของ Task ตาม role
  @Put('/editstatus/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แก้ไขสถานะของ Task ตาม role',
    description: 'แก้ไขสถานะของ Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ตามบทบาทของผู้ใช้ที่ระบุ',
  })
  @ApiBody({ type: UpdateStatusSubDto })
  updateStatus(@Param('id', ParseIntPipe) id: number, @Body() updateStatusSubDto: UpdateStatusSubDto, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemSubService.editStatus(id, updateStatusSubDto, user_id);
  }

  // DELETE /itemsub/delete/{id} - ลบ Task ออกจากรายการ
  @Delete('/delete/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ลบ Task ย่อยจาก Project',
    description: 'ลบ Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ',
  })
  delete(@Param('id', ParseIntPipe) id: number, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemSubService.delete(id, user_id);
  }

  // POST /itemsub/addassignee - เพิ่มผู้รับผิดชอบใน Task
  @Post('/addassignee')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'เพิ่มผู้รับผิดชอบใน Task',
    description: 'เพิ่มผู้รับผิดชอบใน Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ',
  })
  @ApiBody({ type: CreateAssigneeDto })
  addItemSubAssignee(@Body() data: CreateAssigneeDto, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemSubService.addItemSubAssignee(data, user_id);
  }

  // DELETE /itemsub/deleteassignee/{id} - ลบผู้รับผิดชอบจาก Task
  @Delete('/deleteassignee/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ลบผู้รับผิดชอบจาก Task',
    description: 'ลบผู้รับผิดชอบจาก Task ย่อยที่อยู่ภายใต้ Project หลัก (task_item_id) ที่ระบุ',
  })
  deleteAssignee(@Param('id', ParseIntPipe) id: number, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemSubService.deleteAssignee(id, user_id);
  }
}
