import {
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { ErrorService } from 'src/common/custom/handleError';
import { LoginAuthDto } from './dto/login-auth.dto';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

dayjs.extend(utc);
dayjs.extend(timezone);

@Injectable()
export class AuthService extends ErrorService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {
    super();
  }

  async login(loginDto: LoginAuthDto) {
    const user = await this.usersService.findOneByEmail(
      loginDto.task_user_email,
    );

    if (
      !user ||
      !(await bcrypt.compare(
        loginDto.task_user_password,
        user.task_user_password,
      ))
    ) {
      throw new UnauthorizedException('อีเมลหรือรหัสผ่านไม่ถูกต้อง');
    }

    const payload = { sub: user.task_user_id, email: user.task_user_email };
    const response = this.jwtService.sign(payload);
    const { exp } = this.jwtService.decode(response) as { exp: number };
    return {
      access_token: response,
      expire_date: dayjs
        .utc(exp * 1000)
        .tz('Asia/Bangkok')
        .format('DD-MM-YYYY HH:mm:ss'),
    };
  }
}
