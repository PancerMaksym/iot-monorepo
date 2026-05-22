import { Module } from '@nestjs/common';
import { DbServiceController } from './db-service.controller';
import { DbServiceService } from './db-service.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AnomalyModule } from './anomaly/anomaly.module';
import AvailableKey from './dto/available_key.entity';
import User from './dto/user.entity';
import Device from './dto/device.entity';
import { JwtModule } from '@nestjs/jwt';
import { WsModule } from './websock/websock.module';
import Anomaly from './dto/anomaly.entity';

@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT ?? '5432'),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: true,
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
    TypeOrmModule.forFeature([User, AvailableKey, Device, Anomaly]),
    AnomalyModule,
    WsModule,
  ],
  controllers: [DbServiceController],
  providers: [DbServiceService],
})
export class DbServiceModule {}
