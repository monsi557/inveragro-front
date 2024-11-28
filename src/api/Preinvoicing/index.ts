import { appFetch, queryfy } from "@/utils";

import type { IGPAP, TIncType, TInvoice } from "@/types";
import { PreInvoiceFormType, } from "@/configs";
import { RangeValue } from "@nextui-org/react";

export async function getAllInvoice(csr?: number, query?: string, range?:RangeValue<any>): TIncType<IGPAP<TInvoice>> {
  const from = range?.start.year + "-" + range?.start.month + "-" + range?.start.day
  const to = range?.end.year + "-" + range?.end.month + "-" + range?.end.day
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `PreInvoices/Get?currPage=${csr}&query=${query}&from=${from}&to=${to}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getAllInvoiceUS(csr?: number, query?: string): TIncType<IGPAP<TInvoice>> {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `PreInvoices/GetUS?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function getCreditInvoice(csr?: number, query?: string, order?:string): TIncType<IGPAP<TInvoice>> {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `PreInvoices/GetCredit?currPage=${csr}&name=${query}&order=${order}`,
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function getServicesandProduct() {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Selectors/Inventory`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getClientServicesandProduct(id?: number) {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Selectors/ClientInventorySelector?id=${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueInvoice(id?: string): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `PreInvoices/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
export async function getUniqueInvoiceUS(id?: string): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `PreInvoices/GetUniqueUS/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createInvoice(data?: PreInvoiceFormType): TIncType<TInvoice> {

  const [response, error] = await appFetch<TInvoice>({
    httpMethod: "POST",
    uri: `PreInvoices/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createFromPreInvoice(data?: PreInvoiceFormType): TIncType<TInvoice> {

  const [response, error] = await appFetch<TInvoice>({
    httpMethod: "POST",
    uri: `PreInvoices/CreateInvoice`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function reportSales(csr?: number, data?: any) {
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `PreInvoices/SalesByMounth?currPage=${csr}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  console.log(response, error)
  if (error) throw new Error(error.message);
  return response;
}

export async function updateInvoice(data?: PreInvoiceFormType, id?: string): TIncType<TInvoice> {

  // const [response, error] = await appFetch<TInvoice>({
  //   httpMethod: "PATCH",
  //   uri: `/api/Invoices/Update/{id}`,
  //   body: JSON.stringify(data),
  //   extraHeaders: [{ "Content-Type": "application/json" }],
  // });
  // if (error) throw new Error(error.message);
  // return response;

  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "PATCH",
    uri: `PreInvoices/Update/${id}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function updateMethodPay(data?: any, id?: string): TIncType<TInvoice> {

  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "PATCH",
    uri: `PreInvoices/UpdateMethodPay/${id}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function deleteInvoiceDOP(id?: string): TIncType<TInvoice> {

  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "DELETE",
    uri: `PreInvoices/Delete/${id}`,
    body:  JSON.stringify({}),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}



export async function updateInvoiceUS(data?: PreInvoiceFormType, id?: string): TIncType<TInvoice> {

  // const [response, error] = await appFetch<TInvoice>({
  //   httpMethod: "PATCH",
  //   uri: `/api/Invoices/Update/{id}`,
  //   body: JSON.stringify(data),
  //   extraHeaders: [{ "Content-Type": "application/json" }],
  // });
  // if (error) throw new Error(error.message);
  // return response;

  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "PATCH",
    uri: `PreInvoices/UpdateUS/${id}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}
