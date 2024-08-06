import * as Z from "zod";

export const LoginFormSchema = Z.object({
  email: Z.string().email(),
  password: Z.string().min(5),
});

export type LoginFormType = Z.infer<typeof LoginFormSchema>;

export const ForgotFormSchema = Z.object({
  email: Z.string().email(),
});

export type ForgotFormType = Z.infer<typeof ForgotFormSchema>;

export const RestoreFormSchema = Z.object({
  password: Z.string().min(8),
  confirmPassword: Z.string().min(8),
});

export type RestoreFormtype = Z.infer<typeof RestoreFormSchema>;

export const UserFormSchema = Z.object({
  id: Z.any(),
  first_name: Z.string().min(3),
  last_name: Z.string().min(3),
  email: Z.string().email(),
  document: Z.string().min(5),
  document_type_id: Z.string(),
  user_Routes: Z.string(),
  user_Areas: Z.string(),
  user_type_id: Z.string(),
  status_id: Z.string(),
  password: Z.string().optional(),
  confirm_password: Z.string().optional(),
}).refine(
  ({ id, password, confirm_password }) => {
    if (id === "new") {
      if (password === "" || confirm_password === "" || password !== confirm_password) return false;
    }
    return true;
  },
  {
    message: "invalid_match",
    path: ["confirm_password"],
  }
);

export type UserFormType = Z.infer<typeof UserFormSchema>;

export const AreaFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(5),
  description: Z.string().min(5),
});

export type AreaFromType = Z.infer<typeof AreaFormSchema>;

export const ServiceFormSchema = Z.object({
  id: Z.any(),
  cost: Z.any(),
  price: Z.any(),
  name: Z.string(),
  Pool_id: Z.string(),
  status_id: Z.string(),
  description: Z.string(),
  currency_type_id: Z.string()
});

export type ServiceFormType = Z.infer<typeof ServiceFormSchema>;

export const ClientFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(1),
  email: Z.any(),
  address: Z.string().min(1),
  status_type_id: Z.string(),
  document:Z.any(),
  document_type_id: Z.string(),
  phone_number: Z.any(),
  contact_name: Z.any(),
  contact_phone: Z.string().min(1),
  contact_email: Z.any(),
  client_type_id: Z.string(),
  payment_type_id: Z.any(),
  method_type_id: Z.any(),
  billing_type_id: Z.any(),
  companyId: Z.any(),
  discount_by_box: Z.boolean(),
  discount: Z.any(),
  
 
});

export type ClientFormType = Z.infer<typeof ClientFormSchema>;

export const CompanyFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(1),
  email: Z.any(),
  rnc: Z.string().min(1),
  phone_number: Z.any(),
  contact_name: Z.any(),
  contact_email: Z.any(),
 
});
export type CompanyFormType = Z.infer<typeof CompanyFormSchema>;

export const SupplierFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(1),
  email: Z.any(),
  address: Z.any(),
  status_type_id: Z.string(),
  document: Z.string().min(1),
  document_type_id: Z.string(),
  phone_number: Z.any(),
  contact_name: Z.any(),
  contact_phone:Z.any(),
  contact_email: Z.any(),
  supplier_type_id: Z.string(),
});

export type SupplierFormType = Z.infer<typeof SupplierFormSchema>;

export const PurchaseFormSchema = Z.object({
  id: Z.any(),
  credit: Z.boolean(),
  items: Z.any(),
  supplier_id: Z.number(),
  subTotal: Z.number(),
  Supplier: Z.any(),
  currency_type_id: Z.any(),
  total: Z.number(),
  project_id:  Z.any(),
  payment_type_id: Z.any(),
  invoice_date:Z.string()

});

export type PurchaseFormType = Z.infer<typeof PurchaseFormSchema>;

export const EmployeeFormSchema = Z.object({
  id: Z.any(),
  first_name: Z.string().min(2),
  document_type_id: Z.string(),
  last_name: Z.string().min(2),
  employee_type_id: Z.string(),
  payment_type_id: Z.string(),
  document: Z.string().min(1),
  nacionality_id: Z.string(),
  contract_date: Z.string(),
  salary: Z.any(),
  salary_type: Z.string(),
  birth_date: Z.string(),
  status_id: Z.string(),
 
  
});

export type EmployeeFormType = Z.infer<typeof EmployeeFormSchema>;

export const ProjectFormSchema = Z.object({
  id: Z.any(),
  status_id: Z.number(),
  name: Z.string(),
  description: Z.string(),
 // lenght: Z.string(),
 // latitude: Z.string(),
  province_id: Z.number(),
  responsible_id: Z.number(),
  location:Z.string(),
  start_date: Z.string(),
  end_date: Z.string()
});

export type ProjectFormType = Z.infer<typeof ProjectFormSchema>;

export const InventoryFormSchema = Z.object({
  id: Z.any(),
  SKU: Z.string(),
  name: Z.string(),
  cost: Z.string(),
  price: Z.string(),
  quantity: Z.string(),
  status_id: Z.string(),
  description: Z.any(),
  quantity_alert: Z.string(),
  currency_type_id:Z.string(),
  quantity_box: Z.string(),
});

export type InventoryFormType = Z.infer<typeof InventoryFormSchema>;

export const EquipmentFormSchema = Z.object({
  id: Z.any(),
  Year: Z.any(),
  SKU:Z.any(),
  brand: Z.string(),
  model: Z.string(),
  plate: Z.string(),
  type_id: Z.string(),
  description: Z.string(),
  operator_id: Z.string(),
  chasis_number: Z.string(),
  hourly_consume: Z.any(),
  travel_consume: Z.any(),
  default_consume: Z.any(),
  Projects: Z.any()
});

export type EquipmentFormType = Z.infer<typeof EquipmentFormSchema>;


export const EquipmentTypeFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(5),
  description: Z.string().min(5),
});

export type EquipmentTypeFormType = Z.infer<typeof EquipmentTypeFormSchema>;



export const InvoiceFormSchema = Z.object({
  comment: Z.any(),
  notes:Z.string(),
  client_Id: Z.number(),
  suppliers_Id: Z.number(),
  currency_rate:Z.number(),
  created_by_id: Z.number(),
  total_ammount: Z.number(),
  total_discount: Z.number(),
  billing_type_id: Z.number(),
  payment_type_id: Z.number(),
  currency_type_id: Z.number(),
  detail_type_id: Z.number(),
  rnc:  Z.any(),
  invoice_items: Z.any(),
  indirect_costs: Z.any(),
  credit: Z.any(),
  invoice_date: Z.any(),
  project_id: Z.number().nullable(),
  voucher_id: Z.number(),
  method_type_id: Z.any(),
  iTbis: Z.any(),
  subtotal: Z.any(),
  iTbisConstruction: Z.any(),
  isItbis: Z.boolean(),
  isItbisConstruction: Z.boolean(),
  discountByPorcent: Z.boolean(),
})

export type InvoiceFormType = Z.infer<typeof InvoiceFormSchema>;

export const PreInvoiceFormSchema = Z.object({
  id: Z.any(),
  comment: Z.any(),
  notes:Z.string(),
  client_Id: Z.number(),
  suppliers_Id: Z.number(),
  currency_rate:Z.number(),
  created_by_id: Z.number(),
  total_ammount: Z.number(),
  total_discount: Z.number(),
  billing_type_id: Z.number(),
  payment_type_id: Z.number(),
  currency_type_id: Z.number(),
  detail_type_id: Z.number(),
  rnc:  Z.any(),
  invoice_items: Z.any(),
  indirect_costs: Z.any(),
  credit: Z.any(),
  invoice_date: Z.any(),
  project_id: Z.number().nullable(),
  method_type_id: Z.any(),
  iTbis: Z.any(),
  subtotal: Z.any(),
  iTbisConstruction: Z.any(),
  isItbis: Z.boolean(),
  isItbisConstruction: Z.boolean(),
  discountByPorcent: Z.boolean(),
})

export type PreInvoiceFormType = Z.infer<typeof PreInvoiceFormSchema>;


export const SalesReportFormSchema = Z.object({
 start_day:Z.number(),
 start_mounth:Z.number(),
 start_year:Z.number(),

 end_day:Z.number(),
 end_mounth:Z.number(),
 end_year:Z.number()
})

export type SalesReportFormType = Z.infer<typeof SalesReportFormSchema>;