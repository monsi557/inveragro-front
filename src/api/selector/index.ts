import { appFetch } from "@/utils";

import type { TAppRoute, TGIdNamePair, TIncType, } from "@/types";

export async function GetSelectorUserType(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/UserType",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function GetSelectorUserStatus(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/UserStatus",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function GetTotalAppRoutes(): TIncType<Array<TAppRoute>> {
  const [response, err] = await appFetch<Array<TAppRoute>>({
    httpMethod: "GET",
    uri: "Selectors/AllAppRoutes",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getPoolSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/Pool",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getServiceStatusSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/ServiceStatus",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getSelectorClientStatus(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/ClientStatus",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getSelectorCompanyList(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/CompanyList",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getSelectorClientType(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/ClientType",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getItemStatusSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/InventoryStatus",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getSelectorEmployeeStatus(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/EmployeeStatus",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getSelectorEmployeeNacionality(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/EmployeeNacionalities",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getSelectorEmployeeType(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/EmployeeType",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getSelectorPaymentType(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/EmployeePaymentType",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getEquipmentTypeSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/EquipmentType",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getProvincesSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/Provinces",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getProjectStatusSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/ProjectStatus",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getClientOptionsSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/ClientOptions",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getCurrencyOptionsSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/CurrencyOptions",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getBillingTypeSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/BillingType",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getPaymentTypeSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/PaymentType",
  });
  if (err) throw new Error(err.message);
  return response;
}

export async function getProjecSelector(): TIncType<Array<TGIdNamePair>> {
  const [response, err] = await appFetch<Array<TGIdNamePair>>({
    httpMethod: "GET",
    uri: "Selectors/ProjecSelector",
  });
  console.log(response)
  if (err) throw new Error(err.message);
  return response;
}

export async function getvouchersSelector(): TIncType<Array<any>> {
  const [response, err] = await appFetch<Array<any>>({
    httpMethod: "GET",
    uri: "Selectors/VouchersSelector",
  });
  console.log(response)
  if (err) throw new Error(err.message);
  return response;
}

export async function getInventory() {
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Selectors/Inventory`,
  });
  if (error) return [];
  return response;
}

export async function getClientSelector() {
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: `Selectors/ClientList`,
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function getClientByCompanySelector(companyId?: any) {
  console.log(companyId)
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: companyId ? `Selectors/ClientByCompanyList?id=${companyId}` : 'Selectors/ClientByCompanyList',
  });
  if (error) throw new Error(error.message);
  return response;
}


export async function getClientServicesandProduct(id?: any) {
  const [response, error] = await appFetch<any>({
    httpMethod: "GET",
    uri: id ? `Selectors/ClientInventorySelector?id=${id}` : `Selectors/Inventory`,
  });
  if (error) return [];
  return response;
}




