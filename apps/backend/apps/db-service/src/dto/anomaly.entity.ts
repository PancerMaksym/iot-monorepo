import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryColumn,
  PrimaryGeneratedColumn,
} from 'typeorm';
import User from './user.entity';
import Device from './device.entity';

export enum PinType {
  MICRO = 'micro',
  CAM = 'cam',
  REG = 'reg',
}

@Entity()
export default class Anomaly {
  @PrimaryGeneratedColumn()
  id!: number;

  @PrimaryColumn()
  path!: string;

  @ManyToOne(() => Device, (device) => device.anomaly)
  devices?: Device;
}
