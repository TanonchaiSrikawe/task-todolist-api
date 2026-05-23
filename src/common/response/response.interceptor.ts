import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { map } from 'rxjs/operators';

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    return next.handle().pipe(
      map((res) => {
        return {
          code: 200,
          status: 'success',
          message: '',
          data: res?.data ?? res ?? undefined,
          total_data: res?.total ?? undefined,
          current_page: res?.page ?? undefined,
          display_per_page: res?.limit ?? undefined,
          display_in_page: res?.total_in_page ?? undefined,
          total_pages: res?.total_pages ?? undefined,
        };
      }),
    );
  }
}
