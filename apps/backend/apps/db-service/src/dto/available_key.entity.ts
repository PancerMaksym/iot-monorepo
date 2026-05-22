import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import User from './user.entity';
import Device from './device.entity';

@Entity()
export default class AvailableKey {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, (user) => user.available_key, { onDelete: 'CASCADE' })
  user!: User;

  @Column({ unique: true })
  key!: string;

  @OneToOne(() => Device, (device) => device.key)
  devices?: Device;
}
