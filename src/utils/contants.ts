import UserHolder from "@/assets/defaults/base_user.avif";
import { commonPrice } from "./functions.ts";
import { Variants } from "framer-motion";
import type { IMenuOption, IUser } from "@/types";

export const HOST: string = import.meta.env.VITE_HOST_ROUTE ?? ("" as const);

/** Default user for Absence Handling */
export const defaultUser: IUser = {
  email: "example@user.com",
  picture: UserHolder,
  firstname: "Jhon",
  lastname: "Doe",
  role: "Admin",
} as const;

/** Based Supportted files for app (Images, Files) */
export const supportedFileTypes = {
  images: ["png", "jpeg", "jpg", "svg", "tiff", "webp", "jfif"],
  files: [],
};

/** Common Icon Dropdown Classes */
export const DropdownIconClasses = "text-xl text-default-500 pointer-events-none flex-shrink-0";

/** Common Accordeon Item Classes */
export const AccordeonItemClasses = {
  title: "font-normal text-medium",
  content: "text-small px-2",
  trigger: "data-[hover=true]:bg-default-100 rounded-lg h-10 ",
};

/** Total App routes on Sidebar */
export const TOTAL_MENU_OPTIONS: Array<IMenuOption> = [
  {
    route: "/Home",
    icon: "dashboard",
    title: "Dashboard",
  },
  {
    icon: "services",
    title: "Services",
    route: "/Services/List",
  },
  {
    icon: "inventory",
    title: "Inventory",
    route: "/Inventory/List",
  },
  {
    icon: "projects",
    title: "Projects",
    route: "/Projects/List",
  },
  {
    icon: "equipment",
    title: "equipments",
    route: "/Equipments/List",
  },
  {
    icon: "clients",
    title: "Clients",
    route: "/Clients/List",
  },
  {
    icon: "company",
    title: "Company",
    route: "/Companys/List",
  },
  {
    icon: "suppliers",
    title: "Suppliers",
    route: "/Suppliers/List",
  },
  {
    icon: "pucharshing",
    title: "purcharsing",
    route: "/Pucharshing/List",
  },
  {
    icon: "invoicing",
    title: "Invoicing",
    route: "/Invoicing/List",
  },
  {
    icon: "preinvoice",
    title: "PreInvoicing",
    route: "/PreInvoicing/List",
  },
  {
    icon: "accounting",
    title: "Accounting",
    route: "/Accounting",
    childs: [
      { route: "/Accounting/Payroll", icon: "payroll", title: "Payroll" },
      { route: "/Accounting/Receivable", icon: "payroll", title: "Accounts receivable" },
      { route: "/Accounting/Payable", icon: "payroll", title: "Accounts payable" },
      { route: "/Reporting/Sales", icon: "reporting", title: "Sales Reporting" },
      { route: "/Reporting/Shopping", icon: "reporting", title: "Purchasing Report" },
      { route: "/Reporting/Profit", icon: "reporting", title: "Profit Report" },
    ],
  },
  {
    icon: "configurations",
    title: "Settings",
    route: "/Settings",
    childs: [
      { route: "/Settings/Employee", icon: "employees", title: "Employees" },
      { route: "/Settings/Users", icon: "users", title: "Users" },
      { route: "/Settings/Area", icon: "areas", title: "Areas" },
     // { route: "/Settings/Projects", icon: "projects", title: "Projects" },
      { route: "/Settings/Equipment", icon: "equipment", title: "Equipments Setting" },
      { route: "/Settings/Invoices", icon: "invoicing", title: "vouchers" },
      
    ],
  },
];

export const AccordeonitemClasses = {
  title: "font-normal text-medium",
  content: "text-small px-2",
  trigger: "data-[hover=true]:bg-default-100 rounded-lg h-10 ",
};



export const slideVariants: Variants = {
  initial: {
    scale: 0,
    opacity: 0,
    rotateX: 45,
  },
  visible: {
    scale: 1,
    rotateX: 0,
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: [0.645, 0.045, 0.355, 1.0] as any,
    },
  },
  upExit: {
    opacity: 1,
    y: "-150%",
    transition: {
      duration: 1,
    },
  },
  downExit: {
    opacity: 1,
    y: "150%",
    transition: {
      duration: 1,
    },
  },
};

export const defaultLocationState = {
  coords: {
    latitude: null,
    longitude: null,
    accuracy: null,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
  },
  locatedAt: null,
  error: null,
};

export const defaultInvoiceData = {
  subTotal: commonPrice(0.0),
  total: commonPrice(0.0),
  iTbis: commonPrice(0),
  clientData: undefined,
  payment_type_id: "1",
  billing_type_id: "1",
  description: "",
  ClientId: 0,
  order_id: 0,
  currency_type_id: 1
  
  
  
};

export const offsetHorario = 240
