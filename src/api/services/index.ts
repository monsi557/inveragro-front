import { appFetch, queryfy } from "@/utils";

import type { ServiceFormType } from "@/configs";
import type { IGPAP, TIncType, TInvoice, TSMR, TService } from "@/types";

export async function getAllServices(csr?: number, query?: string): TIncType<IGPAP<TService>> {
  const [response, error] = await appFetch<IGPAP<TService>>({
    httpMethod: "GET",
    uri: `Services/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getServiceById(id?: number | string): TIncType<TService> {
  if (id === "new") return {} as TService;
  const [response, err] = await appFetch<TService>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Services/GetSingle/${id}`,
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function createService(data?: ServiceFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "POST",
    uri: `Services/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function updateService(data?: ServiceFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "PATCH",
    body: JSON.stringify(data),
    uri: `Services/Update/${data?.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getUSDServicesInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Services/GetInvoicesUS/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getDOPServicesInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Services/GetInvoicesDOP/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
