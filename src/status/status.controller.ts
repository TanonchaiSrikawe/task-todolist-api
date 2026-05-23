import { Controller, Get } from '@nestjs/common';
import { Query, DefaultValuePipe, ParseIntPipe } from '@nestjs/common';
import { UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { StatusService } from './status.service';
import { ApiBody, ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('Status')
@Controller('status')
export class StatusController {
  constructor(private readonly statusService: StatusService) {}

  // GET /status/list - ดึงรายการสถานะทั้งหมด
  @ApiBearerAuth()
  @ApiOperation({
    summary: 'แสดงรายการสถานะทั้งหมด',
    description: 'แสดงรายการสถานะทั้งหมดที่มีอยู่ในระบบ โดยจะมี todo, in_progress, done เป็นสถานะเริ่มต้น',
  })
  @Get('/list')
  @UseGuards(AuthGuard('jwt'))
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'หมายเลขหน้า' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'จำนวนรายการต่อหน้า' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'ค้นหาตามชื่อหรืออีเมล' })
  @ApiQuery({
    name: 'sort',
    required: false,
    type: String,
    description: 'ฟิลด์การจัดเรียง (เช่น task_status_order,task_status_id)',
  })
  @ApiQuery({ name: 'order', required: false, type: String, enum: ['ASC', 'DESC'], description: 'ลำดับการจัดเรียง' })
  findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('search') search: string = '',
    @Query('sort') sort: string = '',
    @Query('order') order: string = '',
  ) {
    return this.statusService.findAll(page, limit, search, sort, order);
  }
}
