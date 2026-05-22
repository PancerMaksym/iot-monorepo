import { Anomaly } from "./Anomaly";
import { AvailableKey } from "./AvailableKey";

export type DeviceElement = {
  type: string;
  data_url: string;
};

export type Device = {
  id: number;

  key: AvailableKey;

  anomaly?: Anomaly[];

  elements?: DeviceElement[];
};