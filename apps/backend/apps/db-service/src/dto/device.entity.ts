import { Column, Entity, JoinColumn, OneToMany, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import AvailableKey from './available_key.entity';
import Anomaly from './anomaly.entity';

export enum PinType {
  MICRO = 'micro',
  CAM = 'cam',
  REG = 'reg',
}

@Entity()
export default class Device {
  @PrimaryGeneratedColumn()
  id!: number;

  @OneToOne(() => AvailableKey, (key) => key.devices)
  @JoinColumn()
  key!: AvailableKey;

  @OneToMany(() => Anomaly, (anomaly) => anomaly.devices)
  anomaly?: Anomaly[];

  @Column({ type: 'json', nullable: true })
  elements?: {
    type: PinType;
    data_url: string;
  }[];
}
