import { Anomaly } from "./Anomaly";
import { AvailableKey } from "./AvailableKey";

export type User = {
  id: number;
  login: string;

  available_key?: AvailableKey[];
  anomalies?: Anomaly[];
};