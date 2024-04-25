import { appFetch, queryfy } from "@/utils";

import type { IGPAP, TIncType, TBash, TSMR } from "@/types";

export async function getAllBashVoucher(csr?: number, query?: string): TIncType<IGPAP<TBash>> {
  const [response, error] = await appFetch<IGPAP<TBash>>({
    httpMethod: "GET",
    uri: `Vouchers/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createBashVoucher(data: any): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "POST",
    uri: "Vouchers/Create",
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (err) throw new Error(err.message);
  return response; 
}


