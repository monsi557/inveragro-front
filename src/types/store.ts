import type { TGIdNamePair } from "./common.ts";

/** Default Interface for User */
export interface IUser {
  role: string;
  JWT?: string;
  email: string;
  picture: string;
  lastname: string;
  firstname: string;
  routes?: Array<any>;
  id?: string | number;
  user_type?: TGIdNamePair;
  Pool_Area?: TGIdNamePair;
}

export interface IDefaultStorage {
  some?: string;
  user?: Omit<IUser, "JWT">;
  setSome: (newVal: string) => void;
  setUser: (user?: Omit<IUser, "JWT">) => void;
}
