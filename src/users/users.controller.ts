import { Controller, Get, Post, Put, Delete, Body, Param, Query } from '@nestjs/common';
import { DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiBody, ApiTags, ApiOperation, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Users')
@Controller('user')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // POST /user/register - ลงทะเบียนผู้ใช้
  @Post('/register')
  @ApiBody({ type: CreateUserDto })
  @ApiOperation({ summary: '1.ลงทะเบียนผู้ใช้ใหม่', description: 'สำหรับสร้างผู้ใช้ใหม่เพื่อเข้าสู่ระบบ' })
  register(@Body() data: CreateUserDto) {
    return this.usersService.register(data);
  }

  // GET /user/list - ดึงรายการผู้ใช้ทั้งหมด
  @Get('/list')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แสดงรายชื่อผู้ใช้ทั้งหมด และสามารถค้นหา จัดเรียง และกรองข้อมูลได้',
    description: 'แสดงรายชื่อผู้ใช้ทั้งหมดที่มีอยู่ระบบ โดย default จะแสดงเฉพาะผู้ใช้ที่ยังไม่ถูกลบ',
  })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'หมายเลขหน้า' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'จำนวนรายการต่อหน้า' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'ค้นหาตามชื่อหรืออีเมล' })
  @ApiQuery({
    name: 'sort',
    required: false,
    type: String,
    description: 'ฟิลด์การจัดเรียง (เช่น task_user_id,task_user_name,task_user_email)',
  })
  @ApiQuery({ name: 'order', required: false, type: String, enum: ['ASC', 'DESC'], description: 'ลำดับการจัดเรียง' })
  @ApiQuery({
    name: 'filters',
    required: false,
    type: String,
    description: `สำหรับกรองข้อมูลผู้ใช้งานตามเงื่อนไขต่างๆ มีดังนี้<br>
    1.task_user_active=0 จะแสดงผู้ใช้งานที่ถูกลบ<br>
    2.skip_member_item_id={task_item_id} จะแสดงผู้ใช้งานที่ยังไม่อยู่ใน Project นั้นๆ<br>
    3.skip_assignee_sub_item_id={task_item_sub_id} จะแสดงผู้ใช้งานที่ยังไม่ถูก Assign ใน Task นั้นๆ
    `,
  })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search: string = '',
    @Query('sort') sort: string = '',
    @Query('order') order: string = '',
    @Query('filters') filters: string = '',
  ) {
    return this.usersService.findAll(page, limit, search, sort, order, filters);
  }

  // DELETE /user/delete/{task_user_id} - ลบผู้ใช้
  @Delete('/delete/:id')
  @UseGuards(AuthGuard('jwt'))
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'ลบผู้ใช้งานในระบบ',
    description:
      'ลบผู้ใช้งานตาม ID ที่ระบุ โดยจะเป็นการลบแบบนุ่มนวล (soft delete) ซึ่งจะไม่ลบข้อมูลออกจากฐานข้อมูลจริง แต่จะทำเครื่องหมายว่าเป็นผู้ใช้งานที่ถูกลบแล้ว',
  })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.usersService.remove(id);
  }
}
