import { appFetch, sanitize } from "@/utils";

import type { IGPAP, TIncType, TPucharshing, TSMR } from "@/types";
import { PurchaseFormType } from "@/configs";
import { RangeValue } from "@nextui-org/react";

export async function getAllPucharshing(csr?: number, query?: string , range?:RangeValue<any>): TIncType<IGPAP<TPucharshing>> {
  const from = range?.start.year + "-" + range?.start.month + "-" + range?.start.day
  const to = range?.end.year + "-" + range?.end.month + "-" + range?.end.day
  const [response, error] = await appFetch<IGPAP<TPucharshing>>({
    httpMethod: "GET",
    uri: `Pucharshing/Get?currPage=${csr}&name=${query}&from=${from}&to=${to}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getAllCreditPucharshing(csr?: number, query?: string, order?:string): TIncType<IGPAP<TPucharshing>> {
  console.log( order)
  const [response, error] = await appFetch<IGPAP<TPucharshing>>({
    httpMethod: "GET",
    uri: `Pucharshing/GetCredit?currPage=${csr}&name=${query}&order=${order}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getPucharse(id: string): TIncType<TPucharshing> {
  if (id === "0" || id === "new") return {} as TPucharshing;
  const [data, error] = await appFetch<TPucharshing>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Pucharshing/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return data;
}


export async function createPucharse(data: PurchaseFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "POST",
    uri: "Pucharshing/Create",
    body: sanitize(data, JSON.stringify, ["id"]),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (err) throw new Error(err.message);
  return response; 
}

export async function updatePucharse(data: PurchaseFormType, id:string): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "PATCH",
    uri: `Pucharshing/Update/${id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
    body: sanitize(data, JSON.stringify, ["status_type", "_count", "id"]),
  });

  if (err) throw new Error(err.message);
  return response;
}

export async function reportShopping(csr?: number, data?: any) {
   
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `Pucharshing/ShoppingByMounth?currPage=${csr}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  console.log(response, error) 
  if (error) throw new Error(error.message);
  return response;
}

export async function reportProfit(csr?: number, data?: any) {
   
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `Pucharshing/Profit?currPage=${csr}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  console.log(response, error) 
  if (error) throw new Error(error.message);
  return response;
}