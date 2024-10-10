import { appFetch, sanitize } from "@/utils";

import type { ClientFormType } from "@/configs";
import type { IGPAP, TIncType, TClients, TSMR, TInvoice } from "@/types";

export async function getAllClients(csr?: number, query?: string): TIncType<IGPAP<TClients>> {
  const [response, error] = await appFetch<IGPAP<TClients>>({
    httpMethod: "GET",
    uri: `Clients/Get?currPage=${csr}&name=${query}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getClient(id: string): TIncType<TClients> {
  if (id === "0" || id === "new") return {} as TClients;
  const [data, error] = await appFetch<TClients>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Clients/GetSingle/${id}`,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function createClient(data: ClientFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "POST",
    uri: "Clients/Create",
    body: sanitize(data, JSON.stringify, ["id"]),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function updateClient(data: ClientFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "PATCH",
    uri: `Clients/Update/${data.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
    body: sanitize(data, JSON.stringify, ["status_type", "_count", "id"]),
  });

  if (err) throw new Error(err.message);
  return response;
}

export async function getDOPClientInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Clients/GetInvoicesD/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUSDClientInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Clients/GetInvoicesUS/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

// EXP
export async function getAllSearchableClients(csr = 1, qparam?: string, qval?: string): TIncType<IGPAP<TClients>> {
  const [data, error] = await appFetch<IGPAP<TClients>>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Clients/Get?currPage=${csr}${qparam !== "" ? `&${qparam}=${qval}` : ""}`,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function getClientInventory(id: string): TIncType<any> {
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Clients/GetInventory?client=${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function addInventory(data: any): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "POST",
    uri: "Clients/AddInventory",
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function updateInventory(data: any): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "PATCH",
    uri: "Clients/updateInventory",
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function deleteInventory(id: string): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "DELETE",
    uri: `Clients/DeleteInventory/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
