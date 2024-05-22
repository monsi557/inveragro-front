import type { TClients, TPricingsTableItem } from "./TableInterfaces.ts";
import type { QueryKey } from "@tanstack/react-query";

/** Default Handled Theme Type */
export type Theme = "dark" | "light" | "system";

/** Type Generic Id Name Pair  */
export type TGIdNamePair = {
  value?: string | number;
  id: number;
  name: string;
};
/** Type Generic Id Number Pair  */
export type TGIdVoucherPair = {
  voucher_number: number;
  id: number;
  voucher_type_id:number

};

/** Fetch interceptor parameter data type */
export type FetchTypeData = {
  body?: any;
  uri: string;
  hasAuth?: boolean;
  extra?: ResponseInit;
  requestCredencials?: RequestCredentials;
  extraHeaders?: Array<{ [key: string]: string }>;
  httpMethod: "PUT" | "PATCH" | "DELETE" | "POST" | "GET";
};

/**
 * Generic Paginated Api Response => GPAP,
 * This is the Basic And Generic Structure to recive From connected Backend Paginated Endpoints
 */
export interface IGPAP<G> {
  data: Array<G>;
  metadata: {
    prev: number;
    next: number;
    total: number;
    totalPages: number;
    totalPerPage: number;
    currentCursor: number;
    totalRegisters: number;
  };
}

export type usePaginationParamProps = {
  arrProp?: string;
  queryKey: QueryKey;
  queryCaller: Function;
  extraFn?: [Function, string];
};

/**  TIncType => Syntax Sugar for better redability Inc => Inclussive */
export type TIncType<G> = Promise<G | undefined>;

export type ErrorObj = {
  code?: number;
  message?: string;
};

export type TAsyncIncResolver<G> = Promise<[G | undefined, ErrorObj | undefined]>;

/** Type Single Message Response */
export type TSMR = {
  message?: string;
};

/** Type Provider State */
export type ThemeProviderState = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
};

export type TMenuOptionChildrenProp = {
  icon?: string;
  title: string;
  route?: string;
  subTitle?: string;
};

export interface IMenuOption {
  icon: string;
  title: string;
  route?: string;
  subTitle?: string;
  childs?: Array<TMenuOptionChildrenProp>;
}

/** Generic table header type */
export type GTableHeader<G> = Array<{
  name: string;
  className?: string;
  uid: keyof G | "Actions" | "Full_name";
}>;

/** Generic Invoicing Item Type */
export type TInvoicingItem = {
  quantity?: number;
  Product_or_Service?: {
    name?: string;
    price?: number;
    quantity?: number;
    id?: string | number;
    description?: string;
  };
};

export type TAppRoute = {
  route?: string;
  id?: number | string;
  route_category?: string;
};

export type Repl = Array<{ name: string; repl: string }>;

export interface LocationOptions {
  timeout?: number;
  maximumAge?: number;
  enableHighAccuracy?: boolean;
}

export interface LocationState {
  error: string | null;
  locatedAt: number | null;
  coords: {
    speed: number | null;
    heading: number | null;
    latitude: number | null;
    accuracy: number | null;
    altitude: number | null;
    longitude: number | null;
    altitudeAccuracy: number | null;
  };
}

export type TActionCommonBillings = {
  iTbis?: string;
  iTbisConstruction?: string
  total?: string;
  order_id?: number;
  subTotal?: string;
  ClientId?: number;
  description?: string;
  clientData?: TClients;
  payment_type_id?: string;
  billing_type_id?: string;
  BillingId?: string | number;
  EmployeeId?: string | number;
  content?: TPricingsTableItem[];
  notes?: string;
  total_discount?: number;
  rnc?: string;
  currency_type_id?: number
  indirectCosts?:any
  credit?:boolean;
  invoice_date?: any;
  method_type_id?:string;
  project_id?:number;
  comment?:string
  
};
