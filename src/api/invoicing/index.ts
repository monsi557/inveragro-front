import { appFetch, queryfy } from "@/utils";

import type { IGPAP, TIncType, TInvoice } from "@/types";

export async function getAllInvoice(csr?: number, query?: string): TIncType<IGPAP<TInvoice>> {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Invoices/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueInvoice(id?: string): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Invoices/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
