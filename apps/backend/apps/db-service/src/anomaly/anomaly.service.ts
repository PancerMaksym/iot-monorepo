import { Injectable } from '@nestjs/common';
import Anomaly from '../dto/anomaly.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import Device from '../dto/device.entity';
import { HttpService } from '@nestjs/axios';
import { WsGateway } from '../websock/websock.gateway';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class AnomalyService {
  constructor(
    @InjectRepository(Anomaly)
    private anomalyRepository: Repository<Anomaly>,

    @InjectRepository(Device)
    private deviceRepository: Repository<Device>,

    private httpService: HttpService,

    private readonly wsGateway: WsGateway,

    private readonly mailerService: MailerService,
  ) {}

  async setAnomaly(path, key) {
    try {
    console.log('[DB]: Anomaly.set.start: ', path, key);

    const device = await this.deviceRepository.findOne({
      where: { key: { key: key } },
      relations: ['key', 'key.user'],
    });
    if (!device) {
      console.log('[DB]: Anomaly.set.error: Device not Found');
      throw new Error('Device not Found');
    }
    const anomaly = await this.anomalyRepository.create({
      devices: device,
      path: path,
    });
    device.anomaly?.push(anomaly);
    await this.anomalyRepository.save(anomaly);
    await this.deviceRepository.save(device);
    await this.sendWelcomeEmail(device.key.user.login, 'magic');
    await this.wsGateway.emitToUser(device.key.user.id, {
      type: 'refresh',
    });

    console.log('[DB]: Anomaly.set.end: ', anomaly);
    return 'Success';
    } catch (error) {
      throw new Error(`Error: ${error}`)
    }
  }

  async delAnomaly(path, key) {
    try {
      console.log('[DB]: Anomaly.delete.start: ', path, key);

      const device = await this.deviceRepository.findOne({
        where: { key: { key: key } },
        relations: ['key', 'anomaly', 'key.user'],
      });
      if (!device) throw new Error('User not found');
      await this.httpService.axiosRef.delete(
        `http://ml-service:3000/anomaly/delete?url=${encodeURIComponent(path)}`,
      );
      device.anomaly = await device?.anomaly?.filter((el) => el.path !== path);
      await this.deviceRepository.save(device);
      await this.wsGateway.emitToUser(device.key.user.id, {
        type: 'refresh',
      });
      console.log('[DB]: Anomaly.delete.end');
      return 'Success';
    } catch (error) {
      throw new Error(`Error ${error}`);
    }
  }

  private async sendWelcomeEmail(to: string, name: string) {
    try {
      console.log('User: ', process.env.MAIL_USER);
      console.log('Pass: ', process.env.MAIL_PASS)
      await this.mailerService.sendMail({
        to,
        subject: 'Attention',
        template: 'welcome',
        context: {
          name,
        },
      });
    } catch (error) {
      console.log('Error: ', error)
    }
  }
}
