import { Device } from "./Device";
import { User } from "./User";

export type AvailableKey = {
  id: number;
  key: string;

  user?: User;
  devices?: Device;
};