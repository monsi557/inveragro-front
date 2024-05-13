import { AdminHomePageObject, EmployeeHomePageObject, TOTAL_APP_ROUTES } from "@/pages";
import { HOST, TOTAL_MENU_OPTIONS } from "./contants.ts";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import Cookies from "universal-cookie";

import type { ErrorObj, FetchTypeData, IGPAP, IMenuOption, IUser, Repl, TAsyncIncResolver } from "@/types";
import type { InfiniteData } from "@tanstack/react-query";
import type { RouteObject } from "react-router-dom";
import type { TFunction } from "i18next";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Fetch interceptor
 * @param data Dynamic Data type check notation type @type FetchTypeData
 * @returns Intercepted Fetch
 */
export async function appFetch<G>({ httpMethod = "GET", ...data }: FetchTypeData): TAsyncIncResolver<G> {
  try {
    const jjwt: string = new Cookies().get("auth-cookie");
    const secureHeaderCookie = new Headers();
    data.hasAuth && secureHeaderCookie.append("Authorization", `Bearer ${jjwt}`);

    if (data.extraHeaders) {
      data.extraHeaders.flatMap((x) => {
        for (const key in x) secureHeaderCookie.append(key, x[key]);
      });
    }

    const call = await fetch(
      HOST + data.uri,
      httpMethod === "GET"
        ? { headers: secureHeaderCookie, credentials: data.requestCredencials }
        : {
            method: httpMethod,
            body: data.body,
            headers: secureHeaderCookie,
            credentials: data.requestCredencials,
          }
    );

    if (call.status >= 200 && call.status < 300) return [(await call.json()) as G, undefined];
    else {
      const errorObj = await call.json();
      const message = errorObj.error && errorObj.error.message ? errorObj.error.message : errorObj.message;
      const code = errorObj.error && errorObj.error.status ? errorObj.error.status : errorObj.statusCode;
      return [undefined, { message, code }];
    }
  } catch (fetchErrorDescription) {
    console.log({ fetchErrorDescription });
    return [undefined, { message: "Conexión Interrumpida", code: 900 }];
  }
}

/**
 * Function thats used for returning a total of main InfiniteQueryDataArray
 * @param { InfiniteData } data Generified React-Query InfiniteData
 * @returns Flat Array of second Generic Type
 */
export function flatdPaginatedQ<G>(data?: InfiniteData<any>): Array<G> {
  if (data) {
    return (data.pages as Array<IGPAP<G>>).reduce((past, curr) => {
      try {
        return [...past, ...curr.data];
      } catch (_) {
        return [];
      }
    }, [] as Array<G>);
  }
  return [];
}

/**
 * Function thats used for returning a total of main InfiniteQueryDataArray for paginated Single Type Objects
 * @param data Object container of the needed Array to be paginated based off a Query
 * @param prop Prop to Paginate (! need to be an Array)
 * @returns { G } Generic Value passed as Type Generic
 */
export function flatPaginatedIndexQ<G>(data?: InfiniteData<any>, prop?: string): G {
  const prp = prop as keyof G;
  if (data) {
    return (data.pages as Array<IGPAP<G>>).reduce(
      (past, curr) => {
        if (curr) {
          const arp = prop as keyof typeof curr.data;
          const isOk = curr.data ?? { [arp]: [] };
          return {
            ...past,
            ...isOk,
            [arp]: [...(past[prp] as Array<G>), ...(isOk[arp] as Array<G>)],
          } as G;
        }
        return { [prp]: [] } as G;
      },
      { [prp]: [] } as G
    );
  }
  return { [prp]: [] } as G;
}

/**
 * Custom Group by Function due to ECMAES Limitations
 * @param arr Array to be filtered ( Generic )
 * @param key String of key to group By
 * @returns Array Grouped by selected Property
 */
export function groupBy<T, K extends keyof any>(arr: T[], key: (i: T) => K) {
  return arr.reduce((groups, item) => {
    (groups[key(item)] ||= []).push(item);
    return groups;
  }, {} as Record<K, T[]>);
}

/**
 * Function for Capitalizing String
 * @param str String to be Capitalized
 * @returns Capilatized String
 */
export function capitalize(str?: string): string {
  return (str ?? "")
    .split(" ")
    .map((x) => x.replace(x[0], x[0].toLocaleUpperCase()))
    .join(" ");
}

/**
 * Random UUID 4 Space Sized Generator
 * @returns Random UUID 4 space Sized
 */
export function uuidv4Size4(): string {
  return "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) =>
    (parseInt(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (parseInt(c) / 4)))).toString(16)
  );
}

/**
 * Random UUID 1 Space Sized Generator
 * @returns Random UUID 1 space Sized
 */
export function uuidv4Size1(): string {
  return "10000000".replace(/[018]/g, (c) =>
    (parseInt(c) ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (parseInt(c) / 4)))).toString(16)
  );
}

/**
 * File Download Function, based of a given Array of Files, and the desired index to download
 * @param { number } index defines which file to download
 * @param { Array } images array of all Files stored in FileRenderComponent
 * @returns void
 */
export function downloadFile(images: Array<File> | File, index?: number): void {
  const file = Array.isArray(images) ? images[index ? index : 0] : images;
  const url = window.URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", file.name);
  link.click();
  link.parentNode && link.parentNode.removeChild(link);
}

/**
 * Function for common Price Number Formatting
 * @param {number} num Price To be Formatted
 * @returns {string}
 */
export function commonPrice(num: number | string = 0): string {
  const ntf = isNaN(+num) || num === "" ? 0 : typeof num === "string" ? parseFloat(num) : num;
  return new Intl.NumberFormat("en-US", {
    currencySign: "standard",
    style: "currency",
    currency: "USD",
  }).format(ntf ?? 0);
}

/**
 * Function for common Date Formatting to ES ( spanish ) standard
 * @param {Date} date Date To be Formatted
 * @returns { string } formatted Date DD/MM/YYYY
 */
export function commonDate(date?: Date | string): string {
  return (typeof date === "string" ? new Date(date) : date ? date : new Date()).toLocaleDateString('es-ES', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

/** Simple type per ErrorObj validation Function */
export function validateErrObj<G>(value: G | ErrorObj): value is ErrorObj {
  return (value as ErrorObj).code !== undefined;
}

/** Removable and executable function for handling Cookies and Callbacks (Mostly Redirects) */
export function removeCookie(cb?: Function): void {
  new Cookies().remove("auth-cookie");
  cb && cb();
}

/** Total App rendered Routes filter based off user allowed routes */
export function filterAppRoutes(userProf?: IUser): Array<RouteObject> {
  return TOTAL_APP_ROUTES.reduce((old: Array<RouteObject>, curr) => {
    if (curr.path === "/Home")
      return [...old, userProf?.user_type?.id === 1 ? AdminHomePageObject : EmployeeHomePageObject];
    if (!curr.children?.length) return [...old, curr];
    const ttPaths = curr.children.map((x) => ({ filteredId: (`${curr.path}/` ?? "") + x.path, ...x }));
    const filteredActual = ttPaths.filter((x) => {
      return (userProf?.routes ?? [])
        .map((x) => x.Route.route?.toLowerCase())
        .includes(x.filteredId.toLowerCase());
    });
    return [...old, { ...curr, children: filteredActual }].filter(
      (x) =>
        !(
          TOTAL_APP_ROUTES.filter((f) => (f.children ?? []).length > 0)
            .map((xs) => xs.path)
            .includes(x.path) && (x.children ?? []).length === 0
        )
    );
  }, []);
}

/**  Filter Function for Routes to access from sidebar Menu */
export function filterUserSelect(t: TFunction<[string], undefined>, user?: IUser): Array<IMenuOption> {
  return TOTAL_MENU_OPTIONS.reduce((old: Array<IMenuOption>, curr) => {
    const ttr = user?.routes?.map((xs) => xs.Route.route?.toLowerCase());
    if ((curr.childs ?? []).length > 0) {
      const crrt = { ...curr, childs: (curr.childs ?? []).filter((x) => ttr?.includes(x.route?.toLowerCase())) };
      if (crrt.childs.length > 0) return [...old, crrt];
    }
    if (ttr?.includes(curr.route?.toLowerCase())) return [...old, curr];
    else return [...old];
  }, []).map(({ title, childs, ...take }) => ({
    title: t((title ?? "").toLowerCase()),
    childs: childs?.map(({ title: st, ...ct }) => ({ ...ct, title: t(st.toLowerCase()) })),
    ...take,
  }));
}

/** Queryfy String for API consumption */
export function queryfy(_str?: string): string {
  return "";
}

/**
 * Function for parsing Obj to Form data and manipulation it's base returnable
 * @param data Data to be parsed
 * @param filterVal Values to not be parsed
 * @param replazable Values to replace {{ name => propName, repl => new Prop Name }}
 * @returns { FormData } FormData
 */
export function parseFormData<G>(
  data?: G,
  filterVal: Array<string> = [],
  replazable: Repl = []
): FormData | undefined {
  if (!data) return undefined;
  const newFormData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (!filterVal.includes(key)) {
      const rep = replazable.findIndex(({ name }) => name === key);
      if (rep > -1) newFormData.append(replazable[rep].repl, value as string | Blob);
      else newFormData.append(key, value as string | Blob);
    }
  });
  return newFormData;
}

export function getRouteName(route?: string): string {
  const actualRoute = (route ?? "").split("/");
  actualRoute.shift();
  const returnable = actualRoute.join("_").toLowerCase().replaceAll(":", "");
  return returnable === "" ? "home" : returnable;
}
/**
 * Function to clean Object before sending Request
 * @param data Data to be Sanitized
 * @param parser Function to execute before function exit
 * @param cleanProps Props to be filtered out
 * @returns  Generified Obj
 */
export function sanitize<G extends {}>(data: G, parser?: Function, cleanProps?: Array<string>): G {
  let parsedData = {};
  Object.entries<G>(data).forEach(([prop, value]) =>
    !(cleanProps ?? []).includes(prop) ? (parsedData = { ...parsedData, [prop]: value }) : null
  );
  return parser ? parser(parsedData) : parsedData;
}

/**
 * String Merger Class function
 * @param inputs Classes as Inputs
 * @returns String
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function generateSerial(initialStr: string, id?: string | number) {
  const instresectGenId = (id === "new" ? "001" : id) + "";
  return initialStr + "-" + "0".repeat(9 - instresectGenId.length) + instresectGenId;
}

export function generateSingleSerial(id?: string | number) {
  const instresectGenId = (id === "new" ? "001" : id) + "";
  return "0".repeat(9 - instresectGenId.length) + instresectGenId;
}


export function getNameMonthByNumber(numberMonth:number, idioma = 'en') {
  // Crear una fecha usando el número de mes y un año y día arbitrarios
  const fecha = new Date(2000, numberMonth - 1, 1);

  // Formatear la fecha para obtener el nombre del mes en el idioma especificado
  const nombreMes = format(fecha, 'MMMM', { locale: idioma === 'es' ? es : undefined });

  return nombreMes;
}