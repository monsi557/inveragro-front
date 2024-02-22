import { appFetch, queryfy } from "@/utils";

import type { AreaFromType } from "@/configs";
import type { IGPAP, TIncType, TAreas, TSMR } from "@/types";

export async function getAllAreas(csr?: number, query?: string): TIncType<IGPAP<TAreas>> {
  const [response, error] = await appFetch<IGPAP<TAreas>>({
    httpMethod: "GET",
    uri: `Areas/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueArea(id?: string): TIncType<any> {
  if (id === "new") return {};
  const [response, error] = await appFetch<TSMR>({
    httpMethod: "GET",
    uri: `Areas/Get/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createArea(data?: AreaFromType): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    httpMethod: "POST",
    uri: `Areas/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function updateArea(data?: AreaFromType): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    httpMethod: "PATCH",
    body: JSON.stringify(data),
    uri: `Areas/Update/${data?.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}
