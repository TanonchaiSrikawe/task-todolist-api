import { Controller, Get, Post, Put, Delete, Body, Param, Query, Req } from '@nestjs/common';
import { ItemService } from './item.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { ParseIntPipe } from '@nestjs/common';
import * as Express from 'express';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBody, ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Item')
@Controller('item')
export class ItemController {
  constructor(private readonly itemService: ItemService) {}

  // GET /item/list - ดึงรายการ Project ที่ผู้ใช้เป็นสมาชิกอยู่
  @Get('/list')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แสดงรายการ Project ที่ตนเองเป็น member อยู่',
    description: 'แสดงรายการ Project ที่ผู้ใช้เป็นสมาชิกอยู่',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'หมายเลขหน้า' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'จำนวนรายการต่อหน้า' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'ค้นหาตามชื่อ' })
  @ApiQuery({
    name: 'sort',
    required: false,
    type: String,
    description:
      'ฟิลด์การจัดเรียง (เช่น task_item_id,task_item_title,task_item_detail,task_item_start_date,task_item_end_date,task_item_create_at,task_item_status)',
  })
  @ApiQuery({ name: 'order', required: false, type: String, enum: ['ASC', 'DESC'], description: 'ลำดับการจัดเรียง' })
  findAll(
    @Req() req: Express.Request,
    @Query('page', ParseIntPipe) page: number,
    @Query('limit', ParseIntPipe) limit: number,
    @Query('search') search: string = '',
    @Query('sort') sort: string = '',
    @Query('order') order: string = '',
  ) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemService.findAll(user_id, page, limit, search, sort, order);
  }

  // POST /item/add - เพิ่ม Project ใหม่ โดยผู้ใช้จะเป็น Owner ของ Project นั้นในตอนสร้าง
  @Post('/add')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'เพิ่ม Project ใหม่ โดยผู้ใช้จะเป็น Owner ของ Project นั้นในตอนสร้าง',
    description: 'เพิ่ม Project ใหม่โดยผู้ใช้จะเป็น Owner ของ Project นั้นในตอนสร้าง',
  })
  @ApiBody({ type: CreateItemDto })
  addItem(@Body() data: CreateItemDto, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemService.addItem(user_id, data);
  }

  // PUT /item/edit/:id - แก้ไข Project โดยผู้ใช้งานต้องเป็น Owner ใน Project นั้นๆ เท่านั้น
  @Put('/edit/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แก้ไข Project โดยผู้ใช้งานต้องเป็น Owner ใน Project นั้นๆ เท่านั้น',
    description: 'แก้ไข Project ตาม ID ที่ระบุ โดยผู้ใช้ต้องเป็น Owner ของ Project นั้น',
  })
  @ApiBody({ type: UpdateItemDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateItemDto: UpdateItemDto, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemService.editItem(id, updateItemDto, user_id);
  }

  // DELETE /item/delete/:id - ลบ Project โดยผู้ใช้งานต้องเป็น Owner ใน Project นั้นๆ เท่านั้น
  @Delete('/delete/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ลบ Project โดยผู้ใช้งานต้องเป็น Owner ใน Project นั้นๆ เท่านั้น',
    description: 'ลบ Project ตาม ID ที่ระบุ โดยผู้ใช้ต้องเป็น Owner ของ Project นั้น',
  })
  delete(@Param('id', ParseIntPipe) id: number, @Req() req: Express.Request) {
    let user_id: number = req?.user?.['user_id'];
    return this.itemService.delete(id, user_id);
  }
}
