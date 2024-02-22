import { appFetch, queryfy } from "@/utils";

import type { IGPAP, TIncType, TPayrolls, TSMR } from "@/types";

export async function getAllPayrolls(csr?: number, query?: string): TIncType<IGPAP<TPayrolls>> {
  const [response, error] = await appFetch<IGPAP<TPayrolls>>({
    httpMethod: "GET",
    uri: `Invoice/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createPayroll(data?: any): TIncType<TSMR> {
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `Projects/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}
