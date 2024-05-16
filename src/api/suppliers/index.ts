import { appFetch, sanitize } from "@/utils";

import type { IGPAP, TIncType, TInvoice, TSMR, TSuppliers } from "@/types";
import type { SupplierFormType } from "@/configs";

export async function getAllSuppliers(csr?: number, query?: string): TIncType<IGPAP<TSuppliers>> {
  console.log(query)
  const [response, error] = await appFetch<IGPAP<TSuppliers>>({
    httpMethod: "GET",
    uri: `Suppliers/Get?currPage=${csr}&name=${query}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getDOPSuppliersInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Suppliers/GetInvoicesD/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getUSDSuppliersInvoices(id?: string | number, csr?: number): TIncType<IGPAP<TInvoice>> {
  if (id === "new") return { data: [] as Array<TInvoice>, metadata: {} } as IGPAP<TInvoice>;
  const [response, error] = await appFetch<IGPAP<TInvoice>>({
    httpMethod: "GET",
    uri: `Suppliers/GetInvoicesUS/${id}?currPage=${csr}`,
  });
  if (error) throw new Error(error.message);
  return response;
}

export async function getSupplier(id: string): TIncType<TSuppliers> {
  if (id === "0" || id === "new") return {} as TSuppliers;
  const [data, error] = await appFetch<TSuppliers>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Suppliers/GetSingle/${id}`,
  });
  if (error) throw new Error(error.message);
  return data;
}

export async function createSupplier(data: SupplierFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "POST",
    uri: "Suppliers/Create",
    body: sanitize(data, JSON.stringify, ["id"]),
    extraHeaders: [{ "Content-Type": "application/json" }],
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function updateSupplier(data: SupplierFormType): TIncType<TSMR> {
  const [response, err] = await appFetch<TSMR>({
    hasAuth: true,
    httpMethod: "PATCH",
    uri: `Suppliers/Update/${data.id}`,
    extraHeaders: [{ "Content-Type": "application/json" }],
    body: sanitize(data, JSON.stringify, ["status_type", "_count", "id"]),
  });

  if (err) throw new Error(err.message);
  return response;
}

// EXP
export async function getAllSearchableSuppliers(csr = 1, qparam?: string, qval?: string): TIncType<IGPAP<TSuppliers>> {
  const [data, error] = await appFetch<IGPAP<TSuppliers>>({
    hasAuth: true,
    httpMethod: "GET",
    uri: `Suppliers/Get?currPage=${csr}${qparam !== "" ? `&${qparam}=${qval}` : ""}`,
  });
  if (error) throw new Error(error.message);
  return data;
}
