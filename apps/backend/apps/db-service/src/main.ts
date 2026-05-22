import { NestFactory } from '@nestjs/core';
import { DbServiceModule } from './db-service.module';
import { WsAdapter } from '@nestjs/platform-ws';

async function bootstrap() {
  const app = await NestFactory.create(DbServiceModule);
  app.enableCors({
    origin: true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: '*',
  });
  app.useWebSocketAdapter(new WsAdapter(app));

  await app.listen(3000, '0.0.0.0');
  console.log(`Auth service running on port ${3000}`);
}
bootstrap();
