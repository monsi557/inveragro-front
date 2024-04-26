import { appFetch, queryfy } from "@/utils";

import type { InventoryFormType } from "@/configs";
import type { IGPAP, TIncType, TInventory, TInvoice, TSMR } from "@/types";

export async function getAllInventory(csr?: number, query?: string): TIncType<IGPAP<TInventory>> {
  const [response, error] = await appFetch<IGPAP<TInventory>>({
    httpMethod: "GET",
    uri: `Inventory/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueInventory(id?: string): TIncType<TInventory> {
  if (id === "new") return {};
  const [response, error] = await appFetch<TInventory>({
    httpMethod: "GET",
    uri: `Inventory/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createInventory(data?: InventoryFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    httpMethod: "POST",
    uri: `Inventory/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  console.log(response, error)
  if (error) throw new Error(error.message);
  return response;
}

export async function updateInventory(data?: InventoryFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    httpMethod: "PATCH",
    body: JSON.stringify(data),
    uri: `Inventory/Update/${data?.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  console.log(response, error)
  if (error) throw new Error(error.message);
  return response;
}

export async function getDOPInventoryInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Inventory/GetInvoicesDOP/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUSDInventoryInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Inventory/GetInvoicesUS/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
