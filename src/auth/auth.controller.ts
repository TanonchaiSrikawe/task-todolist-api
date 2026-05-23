import { Controller, Get, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginAuthDto } from './dto/login-auth.dto';
import { ApiBody, ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery, ApiBearerAuth } from '@nestjs/swagger'; // ← เพิ่ม

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // POST /auth/login - เข้าสู่ระบบ
  @Post('/login')
  @ApiBody({ type: LoginAuthDto })
  @ApiOperation({
    summary: '2.เข้าสู่ระบบเพื่อรับ JWT token สำหรับการเข้าถึง API',
    description: 'เข้าสู่ระบบด้วยอีเมลและรหัสผ่าน จะได้ JWT token เพื่อยืนยันตัวตนสำหรับการเข้าถึง API',
  })
  async login(@Body() loginDto: LoginAuthDto) {
    return this.authService.login(loginDto);
  }
}
