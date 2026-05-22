// ml.module.ts
import { Module } from '@nestjs/common';
import { YamnetService } from './yamnet.service';
import { AnomalyService } from './ml-service.service';
import { AnomalyController } from './ml-service.controller';
import { HttpModule } from '@nestjs/axios';

@Module({
  imports: [HttpModule],
  providers: [YamnetService, AnomalyService],
  controllers: [AnomalyController],
})
export class MlModule {}