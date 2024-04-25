import { appFetch, queryfy } from "@/utils";

import type { IGPAP, TIncType, TEquipment, TSMR, TProjects } from "@/types";
import type { EquipmentFormType, EquipmentTypeFormType } from "@/configs";

export async function getAllEquipments(csr?: number, query?: string): TIncType<IGPAP<TEquipment>> {
  const [response, error] = await appFetch<IGPAP<TEquipment>>({
    httpMethod: "GET",
    uri: `Equipments/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueEquipment(id?: string): TIncType<TEquipment> {
  if (id === "new") return {};
  const [response, error] = await appFetch<TEquipment>({
    httpMethod: "GET",
    uri: `Equipments/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createEquipment(data?: EquipmentFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    uri: `Equipments/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function updateEquipment(data?: EquipmentFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<any>({
    httpMethod: "PATCH",
    body: JSON.stringify(data),
    uri: `Equipments/Update/${data?.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  console.log(error)
  if (error) throw new Error(error.message);
  return response;
}

export async function getEquipmentProjects(id?: string | number, csr?: number): TIncType<IGPAP<TProjects>> {
  if (id === "new") return { data: [] as Array<TProjects>, metadata: {} } as IGPAP<TProjects>;
  const [response, error] = await appFetch<IGPAP<TProjects>>({
    httpMethod: "GET",
    uri: `Equipments/GetProjects/${id}?currPage=${csr}`,
  });
  console.log(response)
  if (error) throw new Error(error.message);
  return response;
}

export async function getAllEquipmentsTypes(csr?: number, query?: string): TIncType<IGPAP<TEquipment>> {
  const [response, error] = await appFetch<IGPAP<TEquipment>>({
    httpMethod: "GET",
    uri: `Equipments/Type/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createEquipmentType(data?: EquipmentTypeFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<any>({
    httpMethod: "POST",
    body: JSON.stringify(data),
    uri: `Equipments/Type/Create`,
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function updateEquipmentType(data?: EquipmentTypeFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<any>({
    httpMethod: "PATCH",
    body: JSON.stringify(data),
    uri: `Equipments/Type/Update/${data?.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueEquipmentDetail(id?: string): TIncType<EquipmentTypeFormType> {
  if (id === "new") return {} as EquipmentTypeFormType;
  const [response, error] = await appFetch<EquipmentTypeFormType>({
    httpMethod: "GET",
    uri: `Equipments/Type/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getTypeEquipments(id?: string | number, csr?: number): TIncType<IGPAP<TProjects>> {
  if (id === "new") return { data: [] as Array<TProjects>, metadata: {} } as IGPAP<TProjects>;
  const [response, error] = await appFetch<IGPAP<TProjects>>({
    httpMethod: "GET",
    uri: `Equipments/Type/GetEquipments/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}
