import { appFetch } from "@/utils";

import type { IGPAP, TAdminDashboardStats, TIncType, TInvoice } from "@/types";

export async function getDashboardStadistics(time?: string): TIncType<TAdminDashboardStats> {
  const [data, err] = await appFetch<TAdminDashboardStats>({
    httpMethod: "GET",
    uri: `Dashboard/GetStadistics?time=${time}`,
  });
  if (err) throw new Error(err.message);
  return data;
}

export async function getDOPInvoices(csr?: number): TIncType<IGPAP<TInvoice>> {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Dashboard/GetInvoicesDOP?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUSDInvoices(csr?: number): TIncType<IGPAP<TInvoice>> {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Dashboard/GetInvoicesUS?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
