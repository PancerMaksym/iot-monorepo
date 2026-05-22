import { Module } from '@nestjs/common';
import { WsGateway } from './websock.gateway';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import Device from '../dto/device.entity';
import Anomaly from '../dto/anomaly.entity';

@Module({
  imports: [
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  providers: [WsGateway],
  exports: [WsGateway],
})
export class WsModule {}
