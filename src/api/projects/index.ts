import { appFetch, queryfy } from "@/utils";

import type { ProjectFormType } from "@/configs";
import type { IGPAP, TIncType, TProjects, TSMR } from "@/types";

export async function getAllProjects(csr?: number, query?: string): TIncType<IGPAP<TProjects>> {
  const [response, error] = await appFetch<IGPAP<TProjects>>({
    httpMethod: "GET",
    uri: `Projects/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createProject(data?: ProjectFormType): TIncType<TSMR> {
  console.log(data)
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `Projects/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  console.log(response)
  return response;
}

export async function updateProject(data?: ProjectFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<any>({
    httpMethod: "PATCH",
    uri: `Projects/Update/${data?.id}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });

  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueProject(id?: string): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Projects/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getInvoicesProjectDOP(id?: string | number, csr?: number): TIncType<any> {

 
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Invoices/ProjectDOP/${id}?currPage=${csr}`,
  });

  if (error) throw new Error(error.message);
  return response;
}


export async function getInvoicesProjectUSD(id?: string | number, csr?: number): TIncType<any> {

  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Invoices/ProjectUSD/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getPurchaseProjectDOP(id?: string | number, csr?: number): TIncType<any> {
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Pucharshing/ProjectDOP/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  console.log(response)
  return response;
}


export async function getPurcharseProjectUSD(id?: string | number, csr?: number): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Pucharshing/ProjectUSD/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}


