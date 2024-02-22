import { appFetch, queryfy } from "@/utils";

import type { EmployeeFormType } from "@/configs";
import type { IGPAP, TIncType, TEmployee, TSMR, TEquipment, TPayrolls, TProjects } from "@/types";

export async function getAllEmployee(csr?: number, query?: string): TIncType<IGPAP<TEmployee>> {
  const [response, error] = await appFetch<IGPAP<TEmployee>>({
    httpMethod: "GET",
    uri: `Employee/Get?currPage=${csr}${queryfy(query)}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUniqueEmployee(id?: string): TIncType<TEmployee> {
  if (id === "new") return {};
  const [response, error] = await appFetch<TEmployee>({
    httpMethod: "GET",
    uri: `Employee/GetUnique/${id}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function createEmployee(data?: EmployeeFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    httpMethod: "POST",
    uri: `Employee/Create`,
    body: JSON.stringify(data),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function updateEmployee(data?: EmployeeFormType): TIncType<TSMR> {
  const [response, error] = await appFetch<TSMR>({
    httpMethod: "PATCH",
    body: JSON.stringify(data),
    uri: `Employee/Update/${data?.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getEmployeeEquipments(id?: string | number, csr?: number): TIncType<IGPAP<TEquipment>> {
  if (id === "new") return { data: [] as Array<TEquipment>, metadata: {} } as IGPAP<TEquipment>;
  const [response, error] = await appFetch<IGPAP<TEquipment>>({
    httpMethod: "GET",
    uri: `Employee/GetEquipments/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getEmployeePayments(id?: string | number, csr?: number): TIncType<IGPAP<TPayrolls>> {
  if (id === "new") return { data: [] as Array<TPayrolls>, metadata: {} } as IGPAP<TPayrolls>;
  const [response, error] = await appFetch<IGPAP<TPayrolls>>({
    httpMethod: "GET",
    uri: `Employee/GetPayments/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getEmployeeProjects(id?: string | number, csr?: number): TIncType<IGPAP<TProjects>> {
  if (id === "new") return { data: [] as Array<TProjects>, metadata: {} } as IGPAP<TProjects>;
  const [response, error] = await appFetch<IGPAP<TProjects>>({
    httpMethod: "GET",
    uri: `Employee/GetProjects/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

// getAllSearchableEmployees

export async function getAllSearchableEmployees(
  csr = 1,
  qparam?: string,
  qval?: string
): TIncType<IGPAP<TEmployee>> {
  const [data, error] = await appFetch<IGPAP<TEmployee>>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Employee/Get?currPage=${csr}${qparam !== "" ? `&${qparam}=${qval}` : ""}`,
  });
  if (error) throw new Error(error.message);
  return data;
}
