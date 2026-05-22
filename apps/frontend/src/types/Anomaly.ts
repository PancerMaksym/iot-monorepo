import { Device } from "./Device";

export type Anomaly = {
  id: number;

  path: string;

  devices: Device;
};