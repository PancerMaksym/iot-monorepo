import { NestFactory } from '@nestjs/core';
import { ApiServiceModule } from './api-service.module';

async function bootstrap() {
  const app = await NestFactory.create(ApiServiceModule);
  await app.listen(3000, '0.0.0.0');
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: '*',
  });
  console.log(`Auth service running on port ${3000}`);
}
bootstrap();
