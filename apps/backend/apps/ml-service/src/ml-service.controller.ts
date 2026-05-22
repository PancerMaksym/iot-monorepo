import {
  Controller,
  Post,
  Req,
  Headers,
  Get,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { Request } from 'express';
import { AnomalyService } from './ml-service.service';

@Controller('anomaly')
export class AnomalyController {
  constructor(private anomalyService: AnomalyService) {}

  @Post()
  async handleAudio(
    @Req() req: Request,
    @Headers('x-user-key') userKey: string,
  ) {
    const buffer = req.body;
    const res = this.anomalyService.processAudio(buffer, userKey);
    return res;
  }

  @Get('/anomalies/:url')
  async getAudio(
    @Param('url') url: string
  ){
    const res = this.anomalyService.getAudio(url);
    return res;
  }

  @Delete('/delete')
  async delAudio(
    @Query('url') url: string
  ){
    const res = this.anomalyService.delAudio(url);
    return res;
  }
}