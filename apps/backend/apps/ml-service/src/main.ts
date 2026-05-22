import { NestFactory } from '@nestjs/core';
import { MlModule } from './ml-service.module';
import path from 'path';
import { NestExpressApplication } from '@nestjs/platform-express';
import * as bodyParser from 'body-parser';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(MlModule);

  app.use(
    bodyParser.raw({
      type: 'application/octet-stream',
      limit: '10mb',
    }),
  );

  await app.listen(process.env.port ?? 3000);
}
bootstrap();
