import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();

    const status = exception instanceof HttpException ? exception.getStatus() : 500;

    let message: string | string[] = 'Internal server error';

    if (exception instanceof HttpException) {
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const res = exceptionResponse as {
          message?: string | string[];
        };

        message = res.message || 'Internal server error';
      }
    }

    if (status === 401 && (message === 'Unauthorized' || message === 'UnauthorizedException')) {
      message = 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่';
    }

    response.status(status).json({
      code: status,
      status: 'error',
      message,
    });
  }
}
