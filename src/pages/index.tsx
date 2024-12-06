import loadable from "@loadable/component";

import type { RouteObject } from "react-router-dom";
import NotAccess from "./Resolvers/NoAccess.tsx";

// Routes

const LoginPage = loadable(() => import("./Auth/Login.tsx"));
const RestorePage = loadable(() => import("./Auth/Reestore.tsx"));
const NotFound = loadable(() => import("./Resolvers/NotFound.tsx"));
const Error500 = loadable(() => import("./Resolvers/Error.tsx"));

const AdminHomePage = loadable(() => import("./Home/AdminHome.tsx"));

const ServicesListPage = loadable(() => import("./Services/List.tsx"));
const ServicesRootElement = loadable(() => import("./Services/index.tsx"));
const ServicesDetailsPage = loadable(() => import("./Services/Detail.tsx"));

const InventoryListPage = loadable(() => import("./Inventory/List.tsx"));
const InventoryRootElement = loadable(() => import("./Inventory/index.tsx"));
const InventoryDetailsPage = loadable(() => import("./Inventory/Details.tsx"));

const ProjectsRootElement = loadable(() => import("./Projects/index.tsx"));
const ProjectsListPage = loadable(() => import("./Projects/List.tsx"));
const ProjectsDetailsPage = loadable(() => import("./Projects/Detail.tsx"));

const EquipmentsListPage = loadable(() => import("./Equipment/List.tsx"));
const EquipmentsRootElement = loadable(() => import("./Equipment/index.tsx"));
const EquipmentsDetailsPage = loadable(() => import("./Equipment/Detail.tsx"));

const ClientsRootElement = loadable(() => import("./Clients/index.tsx"));
const ClientsListPage = loadable(() => import("./Clients/List.tsx"));
const ClientsDetailsPage = loadable(() => import("./Clients/Detail.tsx"));

const CompanysRootElement = loadable(() => import("./Company/index.tsx"));
const CompanysListPage = loadable(() => import("./Company/List.tsx"));
const CompanysDetailsPage = loadable(() => import("./Company/Detail.tsx"));

const SuppliersRootElement = loadable(() => import("./Suppliers/index.tsx"));
const SuppliersListPage = loadable(() => import("./Suppliers/List.tsx"));
const SuppliersDetailsPage = loadable(() => import("./Suppliers/Details.tsx"));

const PucharshingRootElement = loadable(() => import("./Pucharshing/index.tsx"));
const PucharshingDetailsPage = loadable(() => import("./Pucharshing/Details.tsx"));
const PucharshingListPage = loadable(() => import("./Pucharshing/List.tsx"));

const InvoicingRootElement = loadable(() => import("./Invoicing/index.tsx"));
const InvoicingDetailsPage = loadable(() => import("./Invoicing/Details.tsx"));
const InvoicingListPage = loadable(() => import("./Invoicing/List.tsx"));

const PreInvoicingRootElement = loadable(() => import("./PreInvoicing/index.tsx"));
const PreInvoicingDetailsPage = loadable(() => import("./PreInvoicing/Details.tsx"));
const PreInvoicingListPage = loadable(() => import("./PreInvoicing/List.tsx"));


const AccountingRootElement = loadable(() => import("./Accounting/index.tsx"));

const AccountingPayrollListPage = loadable(() => import("./Accounting/Payroll/List.tsx"));
const AccountingPayrollDetailPage = loadable(() => import("./Accounting/Payroll/Detail.tsx"));

const AccountingReceivableListPage = loadable(() => import("./Accounting/Receivable/List.tsx"));
const AccountingReceivableDetailPage = loadable(() => import("./Accounting/Receivable/Detail.tsx"));

const AccountingPayableListPage = loadable(() => import("./Accounting/Payable/List.tsx"));
const AccountingPayableDetailPage = loadable(() => import("./Accounting/Payable/Detail.tsx"));

const AccountingSalesListPage = loadable(() => import("./Accounting/RSales/List.tsx"));
const AccountingSalesDetailPage = loadable(() => import("./Accounting/RSales/Detail.tsx"));

const AccountingPurchasingListPage = loadable(() => import("./Accounting/RPurchasing/List.tsx"));
const AccountingPurchasingDetailPage = loadable(() => import("./Accounting/RPurchasing/Detail.tsx"));

const AccountingProfitListPage = loadable(() => import("./Accounting/Profit/List.tsx"));
const AccountingProfitDetailPage = loadable(() => import("./Accounting/Profit/Detail.tsx"));

const SettingsRootElement = loadable(() => import("./Settings/index.tsx"));

const SettingsEmployeesListPage = loadable(() => import("./Settings/Employee/List.tsx"));
const SettingsEmployeesDetailPage = loadable(() => import("./Settings/Employee/Detail.tsx"));

const SettingsUsersListPage = loadable(() => import("./Settings/Users/List.tsx"));
const SettingsUsersDetailPage = loadable(() => import("./Settings/Users/Detail.tsx"));

const SettingsAreaListPage = loadable(() => import("./Settings/Areas/List.tsx"));
const SettingsAreaDetailPage = loadable(() => import("./Settings/Areas/Detail.tsx"));

const SettingsProjectsListPage = loadable(() => import("./Settings/Projects/List.tsx"));
const SettingsProjectsDetailPage = loadable(() => import("./Settings/Projects/Detail.tsx"));

const SettingsEquipmentsListPage = loadable(() => import("./Settings/Equipments/List.tsx"));
const SettingsEquipmentsDetailPage = loadable(() => import("./Settings/Equipments/Detail.tsx"));

const SettingsVouchersListPage = loadable(() => import("./Settings/Vouchers/List.tsx"))

export const MinimumRoutes: Array<RouteObject> = [
  { path: "*", element: <NotFound /> },
  { path: "/", element: <LoginPage /> },
  { path: "/Reestore", element: <RestorePage />, caseSensitive: true },
];

export const AdminHomePageObject: RouteObject = {
  path: "/Home",
  errorElement: <Error500 />,
  element: <AdminHomePage />,
};

export const EmployeeHomePageObject: RouteObject = {
  path: "/Home",
  errorElement: <Error500 />,
  element: <NotAccess />,
};

export const TOTAL_APP_ROUTES: Array<RouteObject> = [
  AdminHomePageObject,

  // Services
  {
    path: "/Services",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <ServicesRootElement />,
    children: [
      {
        path: ":id",
        element: <ServicesDetailsPage />,
      },
      {
        path: "List",
        caseSensitive: true,
        element: <ServicesListPage />,
      },
    ],
  },

  // Inventory
  {
    path: "/Inventory",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <InventoryRootElement />,
    children: [
      {
        path: ":id",
        element: <InventoryDetailsPage />,
      },
      {
        path: "List",
        caseSensitive: true,
        element: <InventoryListPage />,
      },
    ],
  },

  // Projects
  {
    path: "/Projects",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <ProjectsRootElement />,
    children: [
      {
        path: ":id",
        element: <ProjectsDetailsPage />,
      },
      {
        path: "List",
        element: <ProjectsListPage />,
        caseSensitive: true,
      },
    ],
  },

  // Equipments
  {
    path: "/Equipments",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <EquipmentsRootElement />,
    children: [
      {
        path: ":id",
        element: <EquipmentsDetailsPage />,
      },
      {
        path: "List",
        element: <EquipmentsListPage />,
        caseSensitive: true,
      },
    ],
  },

  // Clients
  {
    path: "/Clients",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <ClientsRootElement />,
    children: [
      {
        path: ":id",
        element: <ClientsDetailsPage />,
      },
      {
        path: "List",
        caseSensitive: true,
        element: <ClientsListPage />,
      },
    ],
  },

    // Companys
    {
      path: "/Companys",
      caseSensitive: true,
      errorElement: <Error500 />,
      element: <CompanysRootElement />,
      children: [
        {
          path: ":id",
          element: <CompanysDetailsPage />,
        },
        {
          path: "List",
          caseSensitive: true,
          element: <CompanysListPage />,
        },
      ],
    },

  // Suppliers
  {
    path: "/Suppliers",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <SuppliersRootElement />,
    children: [
      {
        path: ":id",
        element: <SuppliersDetailsPage />,
      },
      {
        path: "List",
        caseSensitive: true,
        element: <SuppliersListPage />,
      },
    ],
  },

  // Pucharshing
  {
    path: "/Pucharshing",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <PucharshingRootElement />,
    children: [
      {
        path: ":id",
        element: <PucharshingDetailsPage />,
      },
      {
        path: "List",
        caseSensitive: true,
        element: <PucharshingListPage />,
      },
    ],
  },

  // Invoicing
  {
    path: "/Invoicing",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <InvoicingRootElement />,
    children: [
      {
        path: ":id",
        element: <InvoicingDetailsPage />,
      },
      {
        path: "List",
        caseSensitive: true,
        element: <InvoicingListPage />,
      },
    ],
  },

    // PreInvoicing
    {
      path: "/PreInvoicing",
      caseSensitive: true,
      errorElement: <Error500 />,
      element: <PreInvoicingRootElement />,
      children: [
        {
          path: ":id",
          element: <PreInvoicingDetailsPage />,
        },
        {
          path: "List",
          caseSensitive: true,
          element: <PreInvoicingListPage />,
        },
      ],
    },

  // Reporting
  {
    path:"/Reporting",
    caseSensitive:true,
    errorElement: <Error500 />,
    element: <AccountingRootElement />,
    children: [
      {
        path: "Sales",
        element: <AccountingSalesListPage />
      },
      {
        path: "Sales/:id",
        element:  <AccountingSalesDetailPage />
      },
      {
        path: "Shopping",
        element:  <AccountingPurchasingListPage/>
      },
      {
        path: "Shopping/:id",
        element: <AccountingProfitDetailPage />,
      },
      {
        path: "Profit",
        element: <AccountingProfitListPage />,
      },
      {
        path: "Profit/:id",
        element: <AccountingProfitDetailPage />,
      },
    ]
    
  },

  // Accounting
  {
    path: "/Accounting",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <AccountingRootElement />,
    children: [
      // Payroll
      {
        path: "Payroll",
        element: <AccountingPayrollListPage />,
      },
      {
        path: "Payroll/:id",
        element: <AccountingPayrollDetailPage />,
      },

      // Receivable
      {
        path: "Receivable",
        element: <AccountingReceivableListPage />,
      },
      {
        path: "Receivable/:id",
        element: <AccountingReceivableDetailPage />,
      },
        // Payable
        {
          path: "Payable",
          element: <AccountingPayableListPage />,
        },
        {
          path: "Payable/:id",
          element: <AccountingPayableDetailPage />,
        },

      // Sales
      {
        path: "RSales",
        element: <AccountingSalesListPage />,
      },
      {
        path: "RSales/:id",
        element: <AccountingSalesDetailPage />,
      },
      // Purchasing
      {
        path: "Purchasing",
        element: <AccountingPurchasingListPage />,
      },
      {
        path: "Purchasing/:id",
        element: <AccountingPurchasingDetailPage />,
      },
      // Profit
      {
        path: "Profit",
        element: <AccountingProfitListPage />,
      },
      {
        path: "Profit/:id",
        element: <AccountingProfitDetailPage />,
      },
    ],
  },

  // Settings
  {
    path: "/Settings",
    caseSensitive: true,
    errorElement: <Error500 />,
    element: <SettingsRootElement />,
    children: [
      // Employee
      {
        path: "Employee",
        element: <SettingsEmployeesListPage />,
      },
      {
        path: "Employee/:id",
        element: <SettingsEmployeesDetailPage />,
      },

      // Users
      {
        path: "Users",
        element: <SettingsUsersListPage />,
      },
      {
        path: "Users/:id",
        element: <SettingsUsersDetailPage />,
      },

      // Areas
      {
        path: "Area",
        element: <SettingsAreaListPage />,
      },
      {
        path: "Area/:id",
        element: <SettingsAreaDetailPage />,
      },

      // Projects
      {
        path: "Projects",
        element: <SettingsProjectsListPage />,
      },
      {
        path: "Projects/:id",
        element: <SettingsProjectsDetailPage />,
      },
      // Equipments
      {
        path: "Equipment",
        element: <SettingsEquipmentsListPage />,
      },
      {
        path: "Equipment/:id",
        element: <SettingsEquipmentsDetailPage />,
      },

      // Invoices settings
      {
        path: "Invoices",
        element: <SettingsVouchersListPage />,
      },
    ],
  },

  ...MinimumRoutes,
];
