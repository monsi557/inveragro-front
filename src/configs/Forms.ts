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
});

export type ServiceFormType = Z.infer<typeof ServiceFormSchema>;

export const ClientFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(1),
  email: Z.string().email(),
  address: Z.string().min(1),
  status_type_id: Z.string(),
  document: Z.string().min(1),
  document_type_id: Z.string(),
  phone_number: Z.string().min(1),
  contact_name: Z.string().min(1),
  contact_phone: Z.string().min(1),
  contact_email: Z.string().email(),
});

export type ClientFormType = Z.infer<typeof ClientFormSchema>;

export const SupplierFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(1),
  email: Z.string().email(),
  address: Z.string().min(1),
  status_type_id: Z.string(),
  document: Z.string().min(1),
  document_type_id: Z.string(),
  phone_number: Z.string().min(1),
  contact_name: Z.string().min(1),
  contact_phone: Z.string().min(1),
  contact_email: Z.string().email(),
});

export type SupplierFormType = Z.infer<typeof SupplierFormSchema>;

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
  salary: Z.string().min(3),
  salary_type: Z.string(),
  birth_date: Z.string(),
  status_id: Z.string(),
});

export type EmployeeFormType = Z.infer<typeof EmployeeFormSchema>;

export const ProjectFormSchema = Z.object({
  id: Z.any(),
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
  description: Z.string(),
  quantity_alert: Z.string(),
});

export type InventoryFormType = Z.infer<typeof InventoryFormSchema>;

export const EquipmentFormSchema = Z.object({
  id: Z.any(),
  Year: Z.string(),
  brand: Z.string(),
  model: Z.string(),
  plate: Z.string(),
  type_id: Z.string(),
  description: Z.string(),
  operator_id: Z.string(),
  chasis_number: Z.string(),
  hourly_consume: Z.string(),
  travel_consume: Z.string(),
  default_consume: Z.string(),
});

export type EquipmentFormType = Z.infer<typeof EquipmentFormSchema>;


export const EquipmentTypeFormSchema = Z.object({
  id: Z.any(),
  name: Z.string().min(5),
  description: Z.string().min(5),
});

export type EquipmentTypeFormType = Z.infer<typeof EquipmentTypeFormSchema>;