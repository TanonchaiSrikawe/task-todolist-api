import { Injectable, PipeTransform, ArgumentMetadata } from '@nestjs/common';

@Injectable()
export class TrimPipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (metadata.type !== 'body') {
      return value;
    }

    return this.trimValues(value);
  }

  private trimValues(value: any): any {
    if (typeof value === 'string') {
      return value.trim();
    }

    if (Array.isArray(value)) {
      return value.map((v) => this.trimValues(v));
    }

    if (value !== null && typeof value === 'object') {
      Object.keys(value).forEach((key) => {
        value[key] = this.trimValues(value[key]);
      });
    }

    return value;
  }
}
