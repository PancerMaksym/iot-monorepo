import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import User from './dto/user.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import AvailableKey from './dto/available_key.entity';
import Device from './dto/device.entity';
import { randomBytes } from 'crypto';
import Anomaly from './dto/anomaly.entity';
import { WsGateway } from './websock/websock.gateway';

export enum PinType {
  MICRO = 'micro',
  CAM = 'cam',
  REG = 'reg',
}

@Injectable()
export class DbServiceService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,

    @InjectRepository(AvailableKey)
    private KeyRepository: Repository<AvailableKey>,

    @InjectRepository(Device)
    private deviceRepository: Repository<Device>,

    @InjectRepository(Anomaly)
    private anomalyRepository: Repository<Anomaly>,

    private readonly jwtService: JwtService,

    private readonly wsGateway: WsGateway,
  ) {}

  async getUserData(req: Request) {
    try {
      const authHeader = req.headers['authorization'];
      const token = authHeader.replace('Bearer ', '');
      console.log('[DB] GetData.start: ', token);
      const payload = await this.jwtService.verifyAsync<{
        id: number;
        login: string;
      }>(token);

      const user = await this.usersRepository.findOne({
        where: { id: payload.id },
        relations: [
          'available_key',
          'available_key.devices',
          'available_key.devices.anomaly',
        ],
      });
      if (!user) throw new Error('User Error');
      console.log('[DB] GetData.end: ', user);
      return user;
    } catch (error) {
      console.log('[DB] GetData.error: ', error);
      throw new Error('User Error');
    }
  }

  async createUser(login: string, password: string) {
    try {
      console.log('[DB]: CreateUser.start');
      const hashedPassword = await bcrypt.hash(password, 10);

      const user = await this.usersRepository.create({
        login,
        password: hashedPassword,
      });

      await this.usersRepository.save(user);

      console.log('[DB]: CreateUser.end');
      return 'Success';
    } catch (error) {
      console.log('[DB]: Regist.error:', error);
      throw new Error(`Register error`);
    }
  }

  async login(login: string, password: string) {
    try {
      console.log('[DB]: Login.start: ', login, password);
      const user = await this.usersRepository
        .createQueryBuilder('user')
        .addSelect('user.password')
        .where('user.login = :login', { login })
        .getOne();
      if (!user) throw new Error('User not Found');
      console.log('DB: Login user: ', user);
      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) throw new Error('Wrong data');

      const payload = { id: user.id, login: user.login };
      const key = await this.jwtService.signAsync(payload);
      console.log('[DB]: Login.end: ', key);
      return key;
    } catch (error) {
      console.error('[DB]: Login.error: ', error);
      throw new Error(`Login error`);
    }
  }

  async generateRsa(req: Request) {
    try {
      const authHeader = req.headers['authorization'];
      if (!authHeader) {
        throw new Error('Authorization header missing');
      }
      const token = authHeader.replace('Bearer ', '');
      console.log('[DB] RSA.start: `', token, '`');
      const payload = await this.jwtService.verifyAsync<{
        id: number;
        login: string;
      }>(token);

      let data = await this.KeyRepository.create();

      const key = randomBytes(4).toString('hex');
      console.log('[DB] Key: ', key);
      data.key = key;
      await this.KeyRepository.save(data);

      const user = await this.usersRepository.findOne({
        where: { id: payload.id },
        relations: ['available_key'],
      });
      if (!user) {
        throw new Error('User Error');
      }

      data.user = user;
      await this.KeyRepository.save(data);

      if (!user) throw new Error('User not found');

      user.available_key = [...(user.available_key || []), data];

      await this.usersRepository.save(user);

      console.log('[DB]: RSA.end: ', user);
      await this.wsGateway.emitToUser(user.id, {
        type: 'refresh',
      });
      return 'Success';
    } catch (error) {
      console.error('[DB]: RSA.error: ', error);
      throw new Error(`RSA error`);
    }
  }

  async deleteKey(req: Request, key: string) {
    try {
      console.log('[DB] DeleteKey.start');
      const authHeader = req.headers['authorization'];
      if (!authHeader) {
        throw new Error('Authorization header missing');
      }
      const token = authHeader.replace('Bearer ', '');
      const payload = await this.jwtService.verifyAsync<{
        id: number;
        login: string;
      }>(token);

      const user = await this.usersRepository.findOne({
        where: { id: payload.id },
        relations: ['available_key'],
      });

      if (!user) {
        throw new Error('User undefind');
      }

      user.available_key = user.available_key?.filter((el) => el.key !== key);
      await this.wsGateway.emitToUser(user.id, {
        type: 'refresh',
      });
      await this.usersRepository.save(user);
      console.log('[DB] DeleteKey.end');
      return 'Success';
    } catch (error) {
      throw new Error(`Error: ${error}`);
    }
  }

  async connect(key: string) {
    try {
      console.log('[DB]: Connect.start: ', key);

      const repKey = await this.KeyRepository.findOne({
        where: { key },
        relations: ['devices', 'user'],
      });

      if (!repKey) {
        throw new Error('Invalid key');
      }
      if (repKey.devices) {
        console.log('[DB]: Connect.end: ', repKey.devices);
        return 'Success';
      }

      const device = await this.deviceRepository.create();

      device.key = repKey;
      await this.deviceRepository.save(device);
      repKey.devices = device;
      await this.KeyRepository.save(repKey);
      console.log('[DB]: Connect.end: ', repKey);
      await this.wsGateway.emitToUser(device.key.user.id, {
        type: 'refresh',
      });
      return 'Success';
    } catch (error) {
      console.error('[DB]: Connect.error: ', error);
      throw new Error(`Connect error`);
    }
  }

  async completeStream(key, path) {
    try {
      console.log('[DB]: Disconnect.start: ', key);

      const device = await this.deviceRepository.findOne({
        where: { key: { key: key } },
        relations: ['key', 'key.user'],
      });

      if (!device) throw new Error('Device not found');

      device.elements = await device.elements?.filter(
        (el) => el.data_url !== path,
      );

      await this.deviceRepository.save(device);
      await this.wsGateway.emitToUser(device.key.user.id, {
        type: 'refresh',
      });

      return 'Success';
    } catch (error) {
      throw new Error(`Error: ${error}`);
    }
  }

  async addVideo(path: string, key: string) {
    try {
      console.log('[DB]: AddVideo.start: ', path, key);
      const deviceRep = await this.deviceRepository.findOne({
        where: { key: { key: key } },
        relations: ['key', 'key.user'],
      });

      if (!deviceRep) throw new Error('Device not found');

      if (!deviceRep.elements) {
        deviceRep.elements = [];
      }

      const exists = deviceRep.elements.some((el) => el.data_url === path);

      if (!exists) {
        deviceRep.elements.push({
          type: PinType.MICRO,
          data_url: path,
        });
      }

      await this.deviceRepository.save(deviceRep);
      await this.wsGateway.emitToUser(deviceRep.key.user.id, {
        type: 'refresh',
      });

      console.log('[DB]: AddVideo.end: ', deviceRep);
      return 'Success';
    } catch (error) {
      console.error('[DB]: AddVideo.error: ', error);
      throw new Error(`Connect error`);
    }
  }
}
