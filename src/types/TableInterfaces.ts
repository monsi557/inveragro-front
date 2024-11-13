import { TGIdNamePair, TInvoicingItem } from "./index.ts";

export type TService = {

  id?: number;
  name?: string;
  cost?: number;
  price?: number;
  status_id?: number;
  create_time?: string;
  description?: string;
  Status?: TGIdNamePair;
  currency_type_id?: string;
  Pool_id?: string;
};

export type TInventory = {
  SKU?: string;
  id?: number;
  name?: string;
  cost?: number;
  price?: number;
  quantity?: number;
  status_id?: number;
  create_time?: string;
  description?: string;
  Status?: TGIdNamePair;
  quantity_alert?: number;
  month?: any;
  currency_type_id?: string;
  quantity_box?: number;
};

export type TProjects = {
  id?: number;
  name?: string;
  lenght?: string;
  latitude?: string;
  Status?: TGIdNamePair;
  Province?: TGIdNamePair;
  location?: string;
};

export type TClients = {
  client_type_id: any;
  billing_type_id?: any;
  method_type_id?: any;
  Billing_type?: {
    id: number
  };
  currency?: string
  payment_type_id?: number;
  id?: number;
  name?: string;
  email?: string;
  status?: string;
  address?: string;
  document?: string;
  Type?: TGIdNamePair;
  contact_name?: string;
  phone_number?: string;
  Status?: TGIdNamePair;
  contact_email?: string;
  contact_phone?: string;
  Document_Type?: TGIdNamePair;
  comment?: string;
  discount_by_box?: boolean;
  discount?: number;
  companyId?: number;
};


export type TCompany = {
  id?: number;
  name?: string;
  email?: string;
  status?: string;
  address?: string;
  rnc?: string;
  contact_name?: string;
  phone_number?: string;
  contact_email?: string;
  contact_phone?: string;
  Document_Type?: TGIdNamePair;


};
export type TSuppliers = {
  id?: number;
  name?: string;
  email?: string;
  status?: string;
  address?: string;
  document?: string;
  Type?: TGIdNamePair;
  contact_name?: string;
  phone_number?: string;
  Status?: TGIdNamePair;
  contact_email?: string;
  contact_phone?: string;
  Document_Type?: TGIdNamePair;
  supplier_type_id?: string
};

export type TPucharshing = {
  currency_type_id?: number;
  items: TPricingsTableItem[];
  Payment_type?: { name?: string, id?: number };
  id?: number;
  Supplier?: TSuppliers;
  supplier_id?: number;
  create_time?: any;
  update_time?: Date;
  credit?: boolean;
  iTbis?: number;
  subTotal: number;
  total: number;
  project_id?: number;
  payment_type_id?: number;
  invoice_date?: any;
  voucher?: string;
  method_type_id?: any;
  others: number;
  isformal?: boolean;
  rnc?: string;
  Employee?: TEmployee
};

export type TUsers = {
  id?: number;
  email?: string;
  document?: string;
  last_name?: string;
  first_name?: string;
  Type?: TGIdNamePair;
  create_time?: string;
  Status?: TGIdNamePair;
};

export type TDetailedUser = {
  email?: string;
  document?: string;
  last_name?: string;
  Type?: TGIdNamePair;
  first_name?: string;
  id?: number | string;
  create_time?: string;
  user_picture?: string;
  Status?: TGIdNamePair;
  Document_Type?: TGIdNamePair;
  Pools?: Array<{ Area: TGIdNamePair }>;
  Routes?: Array<{ Route?: { id?: string | number } }>;
};

export type TEmployee = {
  id?: number;
  salary?: string | number;
  document?: string;
  last_name?: string;
  first_name?: string;
  Type?: TGIdNamePair;
  birth_date?: string;
  contract_date?: string;
  Salary_type?: TGIdNamePair;
  Nacionality?: TGIdNamePair;
  Document_Type?: TGIdNamePair;
  phone_number?: string;

};

export type TAreas = {
  id?: number;
  name?: string;
  description?: string;
  total_users?: number;
  total_orders?: number;
  permissons?: Array<{ id: number }>;
  _count?: { Users: number; Orders: number };
};

export type TInvoice = {
  iTbisConstruction?: any;
  iTbis?: any;
  id?: number;
  notes?: string;
  order_id?: string;
  create_time?: Date;
  subtotal?: any;
  total_ammount?: string;
  total_discount?: number;
  payment_type_id?: number;
  billing_type_id?: number;
  Billing_type?: TGIdNamePair;
  Payment_type?: { name?: string, id?: number };
  Employee?: { id?: number | string };
  Invoice_Details?: Array<TInvoicingItem>;
  Client?: TClients;
  Created_by?: { first_name?: string; last_name?: string; };
  currency_type_id?: number;
  invoice_date?: any;
  Project?: TProjects
  voucher_id?: number
  rnc?: string
  delete?: boolean

};

export type TBash = {
  id?: number
  start?: number
  end?: number
  expiration_date?: string
  Voucher_Type?: {
    name?: string,
    id?: number
  }
}

export type TEquipment = {
  name?: string;
  Year?: string;
  brand?: string;
  model?: string;
  plate?: string;
  Type?: TGIdNamePair;
  id?: string | number;
  description?: string;
  chasis_number?: string;
  hourly_consume?: string;
  travel_consume?: string;
  default_consume?: string;
  Operator?: { first_name: string; last_name: string; id: number };
  Projects?: [
    {
      Projects: {
        id: number
      }
    }
  ]
};

export type TPayrolls = {
  id?: string | number;
  create_time?: string;
  date?: any;
  ammount: number;
  income_tax?: string | number;
  fortnightly_advance?: string | number;
  other_disconts?: string | number;
  discounts?: string | number;
  payment_type_id: number,
  employee_id: number,
  ars?: string | number;
  afp?: string | number;
  total_income?: string | number;
  Hours_ammount?: string | number;
  Payment_type?: TGIdNamePair;
  extra_hours_unitary?: string | number;
  total_payment_ammount?: string | number;
  extra_hours_percentual?: string | number;
  Employee?: TEmployee;
  Document?: TEmployee;
  with_disconts?: boolean;
  project_id?:any
};

export type TPricingsTableItem = {
  id: string | number;
  name: string;
  total: number;
  quantity: number;
  description: string;
  singlePrice: number;
  itemId: number | null;
  quantity_box?: number;
};

export type TEquipmentType = {
  name?: string;
  id?: string | number;
  description?: string;
  _count: { Equipments?: number };
};
