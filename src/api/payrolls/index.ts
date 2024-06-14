import { appFetch} from "@/utils";

import type { IGPAP, TIncType, TPayrolls, TSMR } from "@/types";
import { RangeValue } from "@nextui-org/react";

export async function getAllPayrolls(csr?: number, query?: string, range?:RangeValue<any>): TIncType<IGPAP<TPayrolls>> {
  const from = range?.start.year + "-" + range?.start.month + "-" + range?.start.day
  const to = range?.end.year + "-" + range?.end.month + "-" + range?.end.day
  const [response, error] = await appFetch<IGPAP<TPayrolls>>({
    httpMethod: "GET",
    uri: `Payroll/Get?currPage=${csr}&name=${query}&from=${from}&to=${to}`,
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
