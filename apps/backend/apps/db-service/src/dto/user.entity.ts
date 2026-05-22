import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import AvailableKey from './available_key.entity';
import Anomaly from './anomaly.entity';

@Entity()
export default class User {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  login!: string;

  @Column({ select: false })
  password!: string;

  @OneToMany(() => AvailableKey, (available_key) => available_key.user)
  available_key?: AvailableKey[];
}
