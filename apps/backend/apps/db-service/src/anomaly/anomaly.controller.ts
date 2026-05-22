import { Body, Controller, Delete, Post, Query } from '@nestjs/common';
import Anomaly from '../dto/anomaly.entity';
import { AnomalyService } from './anomaly.service';
import { DeleteResult } from 'typeorm';

@Controller('anomaly')
export class AnomalyController {
  constructor(private readonly anomalyService: AnomalyService) {}

  @Post('create')
  async addAnomaly(@Body() body: { path: string; key: string }) {
    return await this.anomalyService.setAnomaly(body.path, body.key);
  }

  @Delete('delete')
  async delAnomaly(@Query('path') path: string, @Query('key') key: string){
    return await this.anomalyService.delAnomaly(path, key);
  }
}
