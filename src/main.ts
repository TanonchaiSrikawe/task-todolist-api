import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ResponseInterceptor } from './common/response/response.interceptor';
import { HttpExceptionFilter } from './common/response/http-exception.filter';
import { ValidationPipe, BadRequestException } from '@nestjs/common';
import { ValidationError } from 'class-validator';
import { TrimPipe } from './common/pipes/trim.pipe';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

function getErrorMessages(errors: ValidationError[]): string[] {
  const messages: string[] = [];

  errors.forEach((error) => {
    if (error.constraints) {
      messages.push(...Object.values(error.constraints));
    }

    if (error.children?.length) {
      messages.push(...getErrorMessages(error.children));
    }
  });

  return messages;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('My API Documentation')
    .setDescription(`API documentation for my NestJS app`)
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Auth', 'Authentication endpoints')
    .addTag('Users', 'User management endpoints')
    .addTag('Status', 'Status management endpoints')
    .addTag('Item', 'Project management endpoints')
    .addTag('ItemSub', 'Task management endpoints')
    .addTag('ItemMember', 'Project member management endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('/api-docs', app, document);

  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      exceptionFactory: (errors) => {
        return new BadRequestException(getErrorMessages(errors));
      },
    }),
    new TrimPipe(),
  );
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
