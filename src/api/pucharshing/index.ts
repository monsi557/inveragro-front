import { appFetch, queryfy } from "@/utils";

import type { IGPAP, TIncType, TPucharshing } from "@/types";

export async function getAllPucharshing(csr?: number, query?: string): TIncType<IGPAP<TPucharshing>> {
  const [response, error] = await appFetch<IGPAP<TPucharshing>>({
    httpMethod: "GET",
    uri: `Pucharshing/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
