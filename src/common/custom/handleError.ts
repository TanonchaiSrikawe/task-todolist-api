import {
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';

export abstract class ErrorService {
  protected handleError(error: unknown, message?: string) {
    if (error instanceof HttpException) {
      throw error;
    }
    const err = error as {
      message?: string;
      sqlMessage?: string;
    };

    throw new InternalServerErrorException(
      message || err.sqlMessage || err.message || 'Something went wrong',
    );
  }
}
