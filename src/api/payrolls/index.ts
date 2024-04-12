import { appFetch} from "@/utils";

import type { IGPAP, TIncType, TPayrolls, TSMR } from "@/types";

export async function getAllPayrolls(csr?: number, query?: string): TIncType<IGPAP<TPayrolls>> {
  const [response, error] = await appFetch<IGPAP<TPayrolls>>({
    httpMethod: "GET",
    uri: `Payroll/Get?currPage=${csr}&name=${query}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createPayroll(data?: any): TIncType<TSMR> {
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `Payroll/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function updatePayroll(data?: any, id?: string): TIncType<TSMR> {
  if (id === "new") return {};

  const [response, error] = await appFetch<any>({
    httpMethod: "PATCH",
    uri: `Payroll/Update/${id}`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniquePayroll(id?: string): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Payroll/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
