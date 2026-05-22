import { Module } from '@nestjs/common';
import { AnomalyService } from './anomaly.service';
import { AnomalyController } from './anomaly.controller';
import Anomaly from '../dto/anomaly.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import Device from '../dto/device.entity';
import { HttpModule } from '@nestjs/axios';
import { WsModule } from '../websock/websock.module';
import AvailableKey from '../dto/available_key.entity';
import User from '../dto/user.entity';
import { MailerModule } from '@nestjs-modules/mailer';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/adapters/handlebars.adapter';

@Module({
  imports: [
    TypeOrmModule.forFeature([Device, Anomaly, AvailableKey, User]),
    HttpModule,
    WsModule,
    MailerModule.forRootAsync({
      useFactory: () => ({
        transport: {
          service: "gmail",
          auth: {
            user: process.env.MAIL_USER,
            pass: process.env.MAIL_PASS,
          },
        },
      }),
    }),

  ],
  providers: [AnomalyService],
  controllers: [AnomalyController],
})
export class AnomalyModule {}
