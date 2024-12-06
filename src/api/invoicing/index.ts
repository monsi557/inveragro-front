import { appFetch, queryfy } from "@/utils";

import type { IGPAP, TIncType, TInvoice } from "@/types";
import { InvoiceFormType, } from "@/configs";
import { RangeValue } from "@nextui-org/react";

export async function getAllInvoice(csr?: number, query?: string, range?:RangeValue<any>): TIncType<IGPAP<TInvoice>> {
  const from = range?.start.year + "-" + range?.start.month + "-" + range?.start.day
  const to = range?.end.year + "-" + range?.end.month + "-" + range?.end.day
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Invoices/Get?currPage=${csr}&name=${query}&from=${from}&to=${to}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getAllInvoiceUS(csr?: number, query?: string): TIncType<IGPAP<TInvoice>> {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Invoices/GetUS?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getAllNull(csr?: number, query?: string, range?:RangeValue<any>): TIncType<IGPAP<TInvoice>> {
  const from = range?.start.year + "-" + range?.start.month + "-" + range?.start.day
  const to = range?.end.year + "-" + range?.end.month + "-" + range?.end.day
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Invoices/GetNulls?currPage=${csr}&name=${query}&from=${from}&to=${to}`,
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function getCreditInvoice(csr?: number, query?: string, order?:string): TIncType<IGPAP<TInvoice>> {
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Invoices/GetCredit?currPage=${csr}&name=${query}&order=${order}`,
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
    uri: `Invoices/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
export async function getUniqueInvoiceUS(id?: string): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Invoices/GetUniqueUS/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createInvoice(data?: InvoiceFormType): TIncType<TInvoice> {

  const [response, error] = await appFetch<TInvoice>({
    httpMethod: "POST",
    uri: `Invoices/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function reportSales(csr?: number, data?: any) {
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `Invoices/SalesByMounth?currPage=${csr}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  console.log(response, error)
  if (error) throw new Error(error.message);
  return response;
}

export async function updateInvoice(data?: InvoiceFormType, id?: string): TIncType<TInvoice> {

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
    uri: `Invoices/Update/${id}`,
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
    uri: `Invoices/UpdateMethodPay/${id}`,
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
    uri: `Invoices/Delete/${id}`,
    body:  JSON.stringify({}),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function nullInvoiceDOP(id?: string): TIncType<TInvoice> {

  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "DELETE",
    uri: `Invoices/NullVoucher/${id}`,
    body:  JSON.stringify({}),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}




export async function updateInvoiceUS(data?: InvoiceFormType, id?: string): TIncType<TInvoice> {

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
    uri: `Invoices/UpdateUS/${id}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}
