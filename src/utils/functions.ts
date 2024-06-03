import { AdminHomePageObject, EmployeeHomePageObject, TOTAL_APP_ROUTES } from "@/pages";
import { HOST, TOTAL_MENU_OPTIONS, offsetHorario } from "./contants.ts";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import Cookies from "universal-cookie";

import type { ErrorObj, FetchTypeData, IGPAP, IMenuOption, IUser, Repl, TAsyncIncResolver, TInvoice, TPucharshing, TSuppliers } from "@/types";
import type { InfiniteData } from "@tanstack/react-query";
import type { RouteObject } from "react-router-dom";
import { t, type TFunction } from "i18next";
import { addMinutes, format } from 'date-fns';
import { es } from 'date-fns/locale';
import jsPDF from "jspdf";
import 'jspdf-autotable'
import autoTable, { RowInput } from 'jspdf-autotable'
import * as XLSX from 'xlsx';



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

export function setCommonPrice(cadena: string) {
  // Verifica si la cadena empieza con el símbolo de dólar
  if (cadena.startsWith('$')) {
    // Elimina el símbolo de dólar
    cadena = cadena.substring(1);
  }
  // Elimina las comas de la cadena
  cadena = cadena.replace(/,/g, '');
  // Convierte la cadena a un número de punto flotante
  let numero = parseFloat(cadena);

  // Verifica si la conversión a número fue exitosa
  if (isNaN(numero)) {
    throw new Error("La cadena proporcionada no es un número válido.");
  }

  return numero;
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


export function getNameMonthByNumber(numberMonth: number, idioma = 'en') {
  // Crear una fecha usando el número de mes y un año y día arbitrarios
  const fecha = new Date(2000, numberMonth - 1, 1);

  // Formatear la fecha para obtener el nombre del mes en el idioma especificado
  const nombreMes = format(fecha, 'MMMM', { locale: idioma === 'es' ? es : undefined });

  return nombreMes;
}

interface PrinType {
  head: RowInput[]
  body: any
  project?: any;
  total: number
  name?: string
}

interface PrinTypePurcharse {
  head?: RowInput[]
  body?: any
  clientData?: TSuppliers
  billData?: any;
  total?: any
  voucher?: string
  purcharse?: any
  others?: any,
  date?: any,
  currency?: any
}

export function printPurcharshing({ head, clientData, billData, voucher, others, purcharse, date, currency }: PrinTypePurcharse) {
  const doc = new jsPDF()

  const content = billData.map((e: any) => {
    return [e?.quantity, e?.name, e?.description, e.singlePrice, e.total]
  })

  console.log(purcharse)
  doc.addImage(img, 'JPEG', 15, 15, 55, 13);
  doc.setFontSize(10);

  // doc.text(`Comprobante: ${"B" + String(voucher)}`, 155, 10)


  doc.text(`Fecha: ${format(date, 'dd/MM/yyyy')}`, 150, 25);
  //doc.text(`Valida hasta: ${fechaVencimiento}`, 140, 30);



  //doc.text("Factura con credito fiscal:", 15, 40);
  doc.text(`NCF:  ${voucher}`, 105, 40);

  doc.text("MIKROG INGENIERIA S.R.L", 15, 45);
  doc.text(`SUPLIDOR: ${clientData?.name}`, 105, 45);

  doc.text("RNC: 131389767", 15, 50);
  doc.text(`DOC: ${clientData?.document}`, 105, 50);

  doc.text("Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste", 15, 55);
  doc.text(`CONTACTO: ${clientData?.contact_phone}`, 105, 55);

  doc.text("E-Mail: mikrogingenieria@hotmail.com", 15, 60);
  doc.text(`E-Mail: ${clientData?.email}`, 105, 60);

  doc.text("Tel.: 829-893-9219; Cel: 829-855-8649", 15, 65);
  doc.text(`Tel: ${clientData?.phone_number}`, 105, 65);

  autoTable(doc, {
    headStyles: { fillColor: "#8B0000", textColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, lineColor: "#a1491d", fontSize: 7 },
    bodyStyles: { fillColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, cellWidth: "wrap" },
    columnStyles: {
      0: {
        cellWidth: 20
      },
      1: {
        cellWidth: 60
      },
      2: {
        cellWidth: 60
      }

    },
    theme: "plain",
    margin: { top: 80, bottom: 0 },
    head: head,
    body: content
  })

  // if (show) {
  //   autoTable(doc, {
  //     headStyles: { fillColor: "#8B0000", textColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, lineColor: "#a1491d", fontSize: 7 },
  //     bodyStyles: { fillColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.2 }, cellWidth: "wrap" },
  //     margin: { top: 0 },
  //     theme: "plain",
  //     head: [["Costos Indirectos", "Cant.", "Unidad", "Costo", "Total"]],
  //     body: inv

  //   })
  // }

  doc.setFontSize(10.5);

  doc.text(`Moneda: ${currency === 1 ? "DOP" : "US"}`, 145, 245)
  doc.text("Descuentos:", 145, 250)
  doc.text(`${others}`, 170, 250)

  doc.text("Itbis:", 145, 255)
  doc.text(`${purcharse?.ITbis}`, 170, 255)





  //font
  doc.setFontSize(8);

  // if (showtaxes) {
  //   doc.text(t("ITBIS"), 35, 265)
  //   doc.text(t("% 18"), 110, 265)
  //   doc.text(String(billData?.iTbis), 170, 265)
  // }

  // if (isItbisConstruction) {
  //   doc.text(t("ITBIS de la Dirección Técnica, De acuerdo norma 7-07"), 35, 270)
  //   doc.text(t("% 10"), 110, 270)
  //   doc.text(String(billData?.iTbisConstruction), 170, 270)
  // }

  //font
  doc.setFont("", "", 700)

  // doc.setDrawColor(100, 0, 0);
  doc.line(15, 275, 190, 275)


  doc.setLineWidth(0.4);
  // doc.line(14.1, 80, 14.1, 100);
  // doc.line(196, 80, 196, 100);

  doc.setFontSize(11);
  doc.text("TOTAL:", 110, 280)
  doc.text(String(purcharse?.subtotal), 170, 280)

  doc.save(`Compra.pdf`)
}

interface PrinTypeTable {
  head?: RowInput[]
  body?: any

}

export function printTable({ head, body }: PrinTypeTable) {
  let total = 0
  const content = body.map((e: any) => {
    total = Number(e.total) + total
    return [e?.voucher, e?.Supplier?.name, e?.create_time ? format(e?.create_time, 'dd/MM/yyyy') : '', e?.invoice_date ? format(e?.invoice_date, 'dd/MM/yyyy') : '', e?.total]
  })
  const doc = new jsPDF()
  doc.addImage(img, 'JPEG', 15, 15, 55, 13);
  doc.setFontSize(10);

  doc.text("MIKROG INGENIERIA S.R.L", 15, 45);

  doc.text("RNC: 131389767", 15, 50);

  doc.text("Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste", 15, 55);

  doc.text("E-Mail: mikrogingenieria@hotmail.com", 15, 60);

  doc.text("Tel.: 829-893-9219; Cel: 829-855-8649", 15, 65);

  autoTable(doc, {
    headStyles: { fillColor: "#8B0000", textColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, lineColor: "#a1491d", fontSize: 7 },
    bodyStyles: { fillColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, cellWidth: "wrap" },
    columnStyles: {
      0: {
        cellWidth: 40
      }

    },
    theme: "plain",
    margin: { top: 80, bottom: 0 },
    head: head,
    body: content
  })

  doc.text("TOTAL", 110, 280)
  doc.text(String(commonPrice(total)), 170, 280)

  doc.save(`Listado.pdf`)
}

export function printTableinvoice({ head, body }: PrinTypeTable) {
  let total = 0
  const content = body.map((e: TInvoice) => {
    total = Number(e?.total_ammount) + total
    return [e?.voucher_id, e?.Client?.name, e?.invoice_date ? format(e?.invoice_date, 'dd/MM/yyyy') : '',  e.subtotal ? commonPrice(e.subtotal) : 0, e?.iTbisConstruction ? commonPrice(e.iTbisConstruction) : 0, e?.iTbis ? commonPrice(e.iTbis) : 0, e?.total_ammount ? commonPrice(e?.total_ammount) : 0,]
  })
  const doc = new jsPDF()
  doc.addImage(img, 'JPEG', 15, 15, 55, 13);
  doc.setFontSize(10);

  doc.text("MIKROG INGENIERIA S.R.L", 15, 45);

  doc.text("RNC: 131389767", 15, 50);

  doc.text("Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste", 15, 55);

  doc.text("E-Mail: mikrogingenieria@hotmail.com", 15, 60);

  doc.text("Tel.: 829-893-9219; Cel: 829-855-8649", 15, 65);

  autoTable(doc, {
    headStyles: { fillColor: "#8B0000", textColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, lineColor: "#a1491d", fontSize: 7 },
    bodyStyles: { fillColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, cellWidth: "wrap" },
    columnStyles: {
      0: {
        cellWidth: 13
      },
      1: {
        cellWidth: 40
      },
      4:{
        cellWidth:24
      },
      5:{
        cellWidth:24
      },
      6:{
        cellWidth:24
      },

    },
    theme: "plain",
    margin: { top: 80, bottom: 0 },
    head: head,
    body: content
  })

  doc.text("TOTAL", 110, 280)
  doc.text(String(commonPrice(total)), 170, 280)

  doc.save(`Listado.pdf`)
}


export function printReport({ head, body, project, total, name }: PrinType) {
  const doc = new jsPDF()
  doc.addImage(img, 'JPEG', 15, 15, 55, 13);
  doc.setFontSize(10);

  doc.text("MIKROG INGENIERIA S.R.L", 15, 45);

  if (project) {
    doc.text(`PROYECTO: ${project.name}`, 105, 45);

  }

  doc.text("RNC: 131389767", 15, 50);

  doc.text("Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste", 15, 55);

  doc.text("E-Mail: mikrogingenieria@hotmail.com", 15, 60);

  doc.text("Tel.: 829-893-9219; Cel: 829-855-8649", 15, 65);

  autoTable(doc, {
    headStyles: { fillColor: "#8B0000", textColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, lineColor: "#a1491d", fontSize: 7 },
    bodyStyles: { fillColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, cellWidth: "wrap" },
    columnStyles: {
      0: {
        cellWidth: 20
      }

    },
    theme: "plain",
    margin: { top: 80, bottom: 0 },
    head: head,
    body: body
  })


  //doc.text("Sub-total:", 145, 260)
  //doc.text(String(billData?.subTotal), 170, 260)
  //font
  doc.setFontSize(8);


  //font
  doc.setFont("", "", 700)

  // doc.setDrawColor(100, 0, 0);
  doc.line(15, 275, 190, 275)


  doc.setLineWidth(0.4);
  // doc.line(14.1, 80, 14.1, 100);
  // doc.line(196, 80, 196, 100);

  doc.setFontSize(11);
  doc.text("TOTAL", 110, 280)
  doc.text(String(commonPrice(total)), 170, 280)

  doc.save(`${name}.pdf`)

}

export const generateInvoiceExcel = (data: any, date: string, fileName = 'data.xlsx') => {
  // Crear una hoja de trabajo (worksheet)

  let total = 0
  const worksheet = XLSX.utils.aoa_to_sheet([
    ['MIKROG INGENIERIA S.R.L'],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 131389767'], // Fila para el subtítulo
    ['Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste'],
    ['E-Mail: mikrogingenieria@hotmail.com'],
    [],
    [t("NCF"), t("client_name"), t("invoice_date"), t("create_time"), t("Subtotal"), t("ITB 10%"), t("ITBIS"), t("total_ammount"),], // Fila para los encabezados de columnas de datos
    ...data.map((e: TInvoice) => {
      total = Number(e?.total_ammount) + total
      return (
        [
          e?.voucher_id,
          e?.Client?.name, e?.invoice_date ? format(addMinutes(new Date(e?.invoice_date), offsetHorario), 'dd/MM/yyyy') : '',
          e?.create_time ? format(addMinutes(e?.create_time ? new Date(e?.create_time) : new Date(), offsetHorario), 'dd/MM/yyyy') : '',
          e.subtotal ? commonPrice(e.subtotal) : 0,
          e?.iTbisConstruction ? commonPrice(e.iTbisConstruction) : 0,
          e?.iTbis ? commonPrice(e.iTbis) : 0,
          e?.total_ammount ? commonPrice(e?.total_ammount) : 0,
        ]
      )
    }
    )
    , // Los datos
    [],
    [],
    [],
    [`Total         ${total}`]
  ]);

  // Aplicar estilos (opcional)
  worksheet['A1'].s = { font: { sz: 16, bold: true } }; // Estilo para el título
  worksheet['A2'].s = { font: { sz: 12, italic: true } }; // Estilo para el subtítulo

  // Crear un libro de trabajo (workbook) y agregar la hoja de trabajo
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

  // Generar el archivo Excel en formato binario
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  // Crear un Blob con el contenido del archivo Excel
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

  // Crear una URL para el Blob y simular la descarga
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();

  // Limpiar después de la descarga
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export const generatePurcharseExcel = (data: any, date: string, fileName = 'data.xlsx') => {
  // Crear una hoja de trabajo (worksheet)

  let  total_ammount = 0
  const worksheet = XLSX.utils.aoa_to_sheet([
    ['MIKROG INGENIERIA S.R.L'],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 131389767'], // Fila para el subtítulo
    ['Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste'],
    ['E-Mail: mikrogingenieria@hotmail.com'],
    [],
    [t("NCF"), t("supli_name"), t("invoice_date"), t("create_time"), t("ITBIS"),  t("total_ammount"),], // Fila para los encabezados de columnas de datos
    ...data.map((e: TPucharshing) => {
      total_ammount = Number(e?.total) + total_ammount
      return (
        [
          e?.voucher,
          e?.Supplier?.name, e?.invoice_date ? format(addMinutes(new Date(e?.invoice_date), offsetHorario), 'dd/MM/yyyy') : '',
          e?.create_time ? format(addMinutes(e?.create_time ? new Date(e?.create_time) : new Date(), offsetHorario), 'dd/MM/yyyy') : '',
         // e.subTotal ? commonPrice(e.subTotal) : 0,
          // e?.iTbisConstruction ? commonPrice(e.iTbis) : 0,
          e?.iTbis ? commonPrice(e.iTbis) : 0,
          e?.total ? commonPrice(e?.total) : 0,
        ]
      )
    }
    )
    , // Los datos
    [],
    [],
    [],
    [`Total         ${total_ammount}`]
  ]);

  // Aplicar estilos (opcional)
  worksheet['A1'].s = { font: { sz: 16, bold: true } }; // Estilo para el título
  worksheet['A2'].s = { font: { sz: 12, italic: true } }; // Estilo para el subtítulo

  // Crear un libro de trabajo (workbook) y agregar la hoja de trabajo
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');

  // Generar el archivo Excel en formato binario
  const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });

  // Crear un Blob con el contenido del archivo Excel
  const blob = new Blob([excelBuffer], { type: 'application/octet-stream' });

  // Crear una URL para el Blob y simular la descarga
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();

  // Limpiar después de la descarga
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
const img = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAcHBwcIBwgJCQgMDAsMDBEQDg4QERoSFBIUEhonGB0YGB0YJyMqIiAiKiM+MSsrMT5IPDk8SFdOTldtaG2Pj8ABBwcHBwgHCAkJCAwMCwwMERAODhARGhIUEhQSGicYHRgYHRgnIyoiICIqIz4xKysxPkg8OTxIV05OV21obY+PwP/CABEIAHYB9AMBIgACEQEDEQH/xAAcAAEAAQUBAQAAAAAAAAAAAAAABwMEBQYIAQL/2gAIAQEAAAAAw3yA9keYYXj7atljDN9IhHMM1uouYLYBvM2VtDhi3Aupr3bGQRrwB81Pmr9/NHy6+KKZ9Zj7a9kjDN9IhDMc7J0Ny9bVqj15a+SvIPNlP6qnql8V+loR1BeB6fNt8zNIuiQf51R7z3re91o+2vZIwzXSPp88863Ikz8u20wSUEKaBtcjQd50nmnhgub/AKnmDKMqyq989HvKvzNEiaHB/nVNSA9P3i5j7a9li+420UNRTRIfLttncuGqW0g7bCDqiqPLPlypO8F/EzyJqkYnuYkvLcrfE0SJokHedU1ID0/eLmPtq2WMADc535ftQCZLuEPOqKoWfLn3O0GfE0SJoEI+i+6D5x+JnkXQ4P8AOqakB6fvFzH21bNF95I4YrQPegoHtdt2QNJwmdlGEfOqKoWfLn3O8GU5okTXtHPiOLa6ofEzyLocH+dU/cC6dvFzH21bNF+a6R9FHllOEM2svyaEZw/eTPBnk/Zx8vMDAv1PcGW8jyke/VCBsH5U+JnkXQ4P86p+4F07eLmPtr2WL810kFLlhOEMW0wSYEZw/edJc22fnge+5HpGHNA88D0mCIqc0SLocHOqakCadvFzHu17PF2a6TCnyqnGGLWYZNHkZw9edQa9C2veB9bHNOftod0OiPWQlaR7BcV6Nt5f+2lOp7S+6lH29BZK9r5cXIUaC8eW/wAh91/fXlOgelx9egAAAAAAAAAAAAAAAAAAAAAIbuNT2/Wcpr++abVXOZwWO2K51OR5Ag+tNmqRPncOrYrZte2/Rt91DPWdnWx+xYDN3Ou5fD0OiwAHIeQz+uZfLaBJ+E1uzs5+57zPxkbSYdx46lDpeBc1jMJq1BIendCc97ho2au9VpzrBHQ0P2Wa17I671+AA4+Z+3o/NPP3OEr6NNGua1SbJOukQpie3+YMVWpXl9rGNuug9E1fM4W0yeAq4yvkM1h73N4vqED/xAAaAQEAAwEBAQAAAAAAAAAAAAAAAQQFAwYC/9oACAECEAAAAPKTBr0LNL06rg6mP9I1LGH9IsbPn4Jn59Fld+2Ys0NtT43KGqrUrHXXj58vpctylPfv5X0WVY7ZU2c60jjpZlh8fXWxqo8ro/Gxhq+jmejyu/fKmzS9Ojyujz3lbz2lUuPnO18vQRm3e+lU6fdSevDURlWfjQc87TzfmF21ncixdkAAAAAEEkJECYmEwkCJgBJAAJH/xAAbAQEAAgMBAQAAAAAAAAAAAAAABQYBBAcCA//aAAgBAxAAAADs3n3jFKsUTYeRJfpFOvPye6fGdD8PUXROmZYefvyq5R+hb8RVk5/ie3YGzU1LTsdpUl9ew1bb53PIzQ7Nym5x8dcvEXaYV736nbots+NCPpj32Kr7FE6El6ddOU3OPjrl4i7DyFnstV3ObpTp1WmoN9LRSLhWi1wUdU5rX1prGnI1AukV9q02rRUbTsMQMTZ94iYAAAAAADIYyDGWMgMAZAAM+cgMD//EADIQAAAGAgECBAUEAgIDAAAAAAECAwQFBgAHEBEVEjM1NhQWFyA0EyEwMTJBJCUiUXD/2gAIAQEAAQgAU81X+EpjFMBi1m8rIKJtZQpgMACGx/WGvFI9zMc2b58TxWvcEVgfbshz4ItsgGNUBcOm6AFKBUylB9+e9/hrl1eR6hEHyCyS6SaqWWu3kiurRq7eOnqxlnP3s3zxiuC7Wq2xKYL8OvktKtIlmdy5m7NJTChgU/hNinmq8Jt3KodUvgn2KNnKRfEpx8E+w7V2QomPxr6XO6YKsltj+sNeKT7mYZs3z4nite4IrA+3ZLnxyTJuGVBt8TYo8MH+sffnveEmzlYBFLt7/O3yGdvkM7fIYLB+ACI8a4lzdV4xWakCxkW7eGWWVXWUWVwiaihvCn8G+z4J9nwT7Pgn2fBPsOkqkPRTGzlZo5ScoRj4j+PauyXWWO/mVUQ4COkR/fO2yWdsks7ZJ52yTztklnbJLO2SeDFyeKearxrYOsO5zwhmwwAIEOUQD9MmGIUQEBtzFuxn3SKGa7OITqpc2P6w14pPuZhmzPOieK37gisDp046hwI5b3hXdifnLmt23jlHrgR/o2Pvz3vGtPT3+dAzoGdAzoGCAZsNmzQk2qiGUgxgszLpsI4lrwgGDkLEMotkkk3AgZ4QzwhnhDOgZYItpIRjki5R6lAeKKcTVlp1cmE7lwc2a7imiqDl+p0DOgZ4QzoGdAzoXOgZ0DPCGKearxrX0dzxsT0EOUfLTwcvnuVfjXvuA2bH9Ya8Un3MwzZvnxPDR0qzdIOUvn+w58/2HPn+xZ8/2LF7zYV0jp866ZGQil3Jv9Dj7897xEWOTh0lUmfz/Ys+f7Fnz/Y8+f7Fg36xY8eOnzg7h1mu48y0ou8HYvoBeP8AYYj0/SJ9ojkh+C6xP/AnFD9st8V81XjXHo7ni4SzyJiQctPn6x58+2PPn6x4F+seMNkuiGAH0VNR8qh+q0xXzVeNa+jueNieghyj5afF89yr8a99wGzY/rDXik+5mGbN8+J/iqNnVinRGzjxAJeoP/z3v8Wu5FmdgqxDYvoBeUPKT+6Q/Bd4T/EvFD9tN8W85XjW/o7njY3t8v3R0i7jHabprDTLeVj0Xaanmq8a19Hc8bE9BDlHyk8HL57lX4177gNmx/WGvFJ9zMM2b50TxHM/jn7Vpn0zPn0yNn0zNn0yPn0yNktQHzFodw34p7476vMzqP8A897xW6oedQcLF+mSufTJXPpkpn0yVz6ZK5OwD2EcESXysvTsp6PVLsT0AvH/AKxDyU/ukPwXeE/xLxQvbTfFvOV41v6O54skJ3uOBpn0yNn0yHPpkbFdaLAQwpvGbhi6WbOMQfvmpBI3U81XjWvo7njYfoAcDiPlE4vnuRfjXvuA2bH9Ya8Un3MwzZvnRPFb9wRWB/X2r/uipzr32+OPvz3vGs/wJD7RzZf4MfxHeoscv6JlK4oYOIW2RD1mkKnfofO/w+d9hs77DZ3yGyftUS1j3BUgDoABxSETJ1ll1eJGReOkjZRLCxjyLsnfeYnO8xWd6iMCZiP9hNw5Q/ZWdhk0zHPZJNKUmHLtLOuK+arxrb0dzxsP0AOUfKJxfPci/GvfcBs2P6w04pPuZhmzfOieK37gisD+g+z/AFi3lKYPGvfb44//AD3vGs/wJD7tl/gR/Ed6ixx8zSfMl2qsiwcRzxZo4wQAf78Jc8Jc8IZ4QzwlwAAOImMcSr9Fog1bJNWyKCV9gztH4yKXHhDPCXPCXPCXPCXOgc16ktBjElJFUQBVXPEXNa+juuNh9AgAzxFwTFxHyk+L6IfMq+eIua8EBsA5scQ7w0zxFykGD5mYdNmiH60TniLlbMA2CJwv9B9q3lqYJi9RzxFzXnt8cfmKD99njJmsxAWEh92yxAGEfniLkcYvcWOB/QZYa2ym0AKpK1eaizmBYRAB6D4i54i54i54i54gwP3HoEVVJqTOXwQNeZQrb9NHpjpqg6QUQXnKE+aHOrHLIrIHEi3iLniLniLniLnUM6hjKKkX5wI1rNHIxOR3I+HO2RwiPXtUdiKCCBRIjiqCKxPAr2uOztkdgftwqyaLH8avbI7EmbRE3iSVZtVzAZbtkdibFmicDprNW6/T9XtcfhGDFMwHJ9n+8EOudtj87bH4kikiXwJDFxxjCYe0xmItm7cBKj9g4sgisAAr25hgR7EpgEA4EuHZtDj1P25hnb2GduY525jnb2GEaNU/3J9p0UlA/wDPt7HO3sc7exzt7LO3ssBizD+gKUodA/8Ag+w9iStZl2zKPsWxXsHXIBdR1cNjt641sakFssXVRkpqRiLpsCzElHMZrzZkrOyYxslG7QukxLhHxjOZ2AwOs8sUTerzb5RZrC03Zs+8sTeGk5XZ1hTtriGY3rZc1A2NeNj0nu4T+AcntnzR7D2OBlth3mqTYspa/bFlIB1Fox01sV/C1SBeLr2/ZBa0lZT66uLu0Rrs7tRQiZDHO12bO2GeJF12vbKnV7YWvymXKzkrMKo/Fhcthy8LLzbeibNeSiUuEvE32726XVZwlS2bYV7IhDSlm2fNfMB4OBnL1fKlMgykrps9zDkjkY+YuGxoOOiJJ2yst5sELGSMHH7QvclKpRjZ1bLbWoV/IWNlb9jTELLTjWk7IkZhnNdy1/f7JY58rN2TZtkdXEIhnZtnzRbCpCQc/fr5U5gjJ/ddnuIdKMSjpm37Gg4qHlHb7ZkgFFYzSEFsWSGmSk/LRNv2DZGsvIMtd7GlZ1+qwk0dkWyzTxIyAa7ItsVZu0Sn8o/sGbBVNLX5+gTbq4DZkGKezv8AralToUH3/A1VEI5TZ6Hr9PdpycAvSm8PaZaB121shphV1A2+QuSFMmgsWqABhBW6aNqZAD2wHitCTNL39gueaF1O316DNg+2Ui6TWl6ivIK2ps/aIiS63jrL7NX7heHqCO3VipzcbHFtY2yOq8FESmnWYtagC2Wiej4GHXevmMq7i5Az6NjntVplhIXjeD3ohCMgo0RFH1sk1lLNCVat0ueXhNRADKOtcyfViILW5N4tQUjS1/YLnvagzGwZBAmyac2k3RHkXDz0JK9vhbkdswrFUdkZafZC5uBVx3g86JQbIO8TkXr9KNyMZxsTrKwyTbTxCNELPMH1ikDq5IO1qKmMvf2C55uq0ObllV39+EJC9PGiFjr9QkiMGsxtRCNimdbhY2wh27WFUZZCf9XpybdZQerGCu8xml2QHn37w1TIM5sVksb+Ucq4d22KyUWnesvsh0kpuh0c1nbIZsZAWUVSWQSlmZjreFg27Dq01XMLEoF7jakWR+J2JcEbLV4Rdsx/4GlpBUlC6tKtfJImn0ypSc4/yqzzWFsLSXePNosZ+uWdFnpdEpJOdfZrZHuV/jFFYgO8bJbCrcRGU2NIIqbpciM/HNcpTQrOqQSJd0tlj1hmsCMlCOaUeLWrSjcbHEHehm6TqDaGZBt1nYP6tWIZnMMFI7V8AARVpYx+upeJJR0Ds6ndpkNKtSDPSjrKWAyuxI5VVi7Ra3lN2/s75C13RVRps1UWNEkSJ6PaEEZ13m5XR1bYCObRD4Gs0qLJJNzttSQfghbSxi6BNxZddx6xK/c5VPXM9HQEyu+eUNsM7sBq5Ok9I1vnxr+1yBbbcTHQ2sPS2HZF22gLQ1VaFnLUxXoUDBNRbHjNSHUzXQ/AUO5yZNLMyK2d0sP3/wD/xABEEAACAQICBQYKBwcEAwAAAAABAgMABBARBRIxVJMTIVFSsbIgIjJBU3KBksLRFDAzYWJxozRCQ2NzguEkRJGhcMHi/9oACAEBAAk/AOu3b9SxDA5gg5EVIZIScln86etRBBGYIrdviw6JO5XVm+HDeF8LbLP/ANIM8P4sqJ7xyrYABW8S98/Uu09r1jzvHTh0dQysOcEHAK94R7IwfOaneWQ/vMfqJ3ikHnU9tBY7xBmQNjjpXB8lHMoG1m6BUhjgz8WFDkPb0/V+kbtwgkcZ5EqhbsFWc/Db5VbyovSyFRjZz8NqtZlUbSUYYtm9rlqf02rdviw6Je5XVm+HDeF8I/ZQs/vnDYjNIf7BhvEveOEEkgB5yqFuyrK44TfKrK44TfKrK44TfKrG44TVZXHCb5YnMIvKw/8AsVz8khKjpbYBTlpJGLOx85OEbO2WxVLH/gVaT8NvlVpccJvlVpPwm+VWc/Cb5VaT8NvlUboeh1K9uDaskTBlP3ivJliDUx5G1JjQfi/eONjccJqsLnhNVhccJqsLnhNVhc8JqsLnhNVhc8JqsLnhNVhc8Jq9I3bhvTd0UK3iPEfuilBBpNSMhHCjYC4w2Nav/wBMK3b4sOiXuV1Zvhw3lfCOaoVjB9QYD7KAL75w3iXvnDeB3RgKFDBQsk0bGUDzkHINh51lB92tjzxA4xgeKC7+dz0nAUKFCowdWNmRvOrAbRXnGHmaUD2Oa2tLIT+ZbCMPMsuohIz1ABQwGAFChQGHXbtw3pu6MN5jx6ow9DFhusnaK3b4sOiXuV1Zvhwy5SJwy5jMZimt+HTW/Dprfh01vw6niTWGRZEyOIyNxLmvqpzYbzL3zgYwsj6za663PT2/Cp7fhU8HCp4OFUkHCqYySttY4DxIIyo9eSt5iw6RXVHhehfsrqjDry9816R+3Dem7BgVEhnRM2GsMmqWDh1LBwqlg4VSwcOrJHXztESDUwfrA8zL9xGHXbtw3pu6MN4jx6ow9DFhusnaK3b4sOiTuGurN8P1Tk2crcInzjDeZe+fqkCTxEu38wMfKreYsOkV1R4XoX7K6Bh6SXvmvSN24b03YMN6i8KQpIn/AAw6Grm1uZlO1WG0V127cN6bujDeI8eqMPQxYbrJ2it2+LDok7hrqzfDg+py0gTWyzyzrSv6VaV/SrSv6VaV/SrSv6VXS3IjBLpqarZDE5ugMTH+mcq3iXvnC8EPJSBMtTWz5s60svB/zWll4P8A9VpYcH/NaWHB/wA1pUcH/NEOjgmORdjZYHmaURt6snNW8xY9UeF6F+yugYdebvGvSP24b03YMJ+SylV9bLPya0r+lWlf0q0r+lWlFLeYNFkKTVlibJhhO6KTmQD5667duG9N3RhvEePVGHoYsN1k7RW7fFh0Sdw11Zvhw3lfC6px3iWt4l75w3kd0eFvB7hw3mLvCv4csTnG6jgmCgSRyMFII6M60jbcVa0jbcVa0jbcVa0lbcVa0jbcVauo555IyqIjBudhtOVeYYbX139jMaGRSaRT7GOEgiEkmukh5l6CDWkLfiLWkLfiLV/b8Rav7fiLV/Bn/UWtI24A/mChlGdVU+8KNuPXbtw3tu6MN4ix6ow9DFhusnaK3b4sP5ncNdWb4cN5Xwuqcd4lreZu+cN5HdHhbwe4cN4i7wryJoyp9tLlJG3vDzMPuOAoCgKFCgMQc3PjN1F87UMkiQIo+4UmcFwRr/hkxUUBQFAUBQGMGc8hL5HagOwUR5bdtMK3tu6MN4iphRFdUYehiphW6ydordviphRGyTuGurN8NMKI/aV8LqmmFMK3iWmH7TN3zTD/AJFbwO6PC3g9w0woj9oi7ww8SZAeTmG0fMVatJGNksYLL8xXNTCmFMKIphXP9wq3MMR2yygqPYNpoa8jfaSna5wjV43UhlIzBBrO4g6n8RfnUTxsPM6le2iKIoiiMDVnLKekKcvaTRWWcc6RjnRPmcLKDhrVlBw1qJI1zzyUAdmEauvQwzFWUHDWrKDhrjbRO3SyAmrODhrVvEhyyzVQDVvG5AyBZQasoOGtW0SMNjBACKhSTLZrKD21ZwcNatYVYbCEAI8O0g4Yqzh9xajVF6FGQqygJJzJMa1Y2/DWoUjBOZCqF8KJHA6wBq0h9wVawgg8x1BiKt42P3qDVrD7i1aw+4tWkPuLVpF7i1aw+4tQRr+SgeFGrfmAatYfcFWsPuCraL3BVtF7gq1i9wVbRe4KAH/giK2fO2EsplUkgk1axy6Tv7YTFOdYo6u7BbO4lCpDyWb1ZBZLGURFYjkJmbZlTaOtILFNd9dC1QQnOB5RPECmQTzMKs7B5JXk5EOCPFXpOdWNhDoy2gllmaBs5PEXMBaFjYpHEZCZFL5LUUE4nmaHlIgUIZKhtDCL5LZCyEvtCmo7Vo4Yo8zIhY671ozRIU5HPXq2gDi5FsJ5gW15M9UkCnsb3JEkYIhTNXqKD/UWgnlEyFiusatIpdJaSh5QJzpEg25mr6wSzkmCJDyPjnM5VbJHPbShC6eQ+sKOSqCWPQBVhaojlyk10WOaptchas7Rybl7cy22a5OmEHLOXWKKPPIF2q40bb2ljmWQxHN8hmQtQxj6BZtdctCMs0WhY2CJGZc5VMmSCora5Ety0HKxrqFWFQQBxci25aUFy8hOVXdhfERJKVSPIZPVmn0m5s47lzNmREJRmFq50e0V+uaRCHnXmDZNVlYJrCVLoTk5B0bLxKj0c9xLKYlzQ5Ziraydy8UVnFbHLWd8yS5q60fb2ljnrRGLMtqjM5Z1bw69hZm4EyAoGA8xFJaiBYHlkKRkGktfoz6S+joTGS+oHyqCAMtyLflZRrl5CcqudH3hESSkJEVGTVaR/SLqzjumM2ZESy1faPKX4zjhEHOoy16t4Y76a8NuUYFo/EzJIqKJzFdCGCOFdTXNXWj7K2sELupizz5i+QJzqKI6lu8wnQamQTrihbWSSl9R5V121EGZd6e2v0S7W3k1E1CcyBmpH1/p4bVO7XkWFhDCorzRB2H9NAO1q5n0lpOSc+pHVreyR6WkmDPAuxEAi52qzv4ZrTRzxl7l8/ttgFQW0tzbQEN9IOShZOaobKIztBBbC38+s+b0PsYdRT6iF6GaWdnNO3drnzuZrtvZm9Isk0+kykCt5J5M5AH3at9Fx6PiDvO0RzcIqk81aNfSFxHJJc8gjBS1XK2Ek0yRiAIzfZcwiBrZGILVBXk6P0bFHUVnHYsA9sIjnKdQbX9+tt1dSyexfEoF4/IEY2yM+xBUstkGMiI4ycpG20Akc5UVBd6W0g6xFbwuipncgHNFw2tJLMR6oCipVig0hJK7kyiLMM/yWm13vRDau4n5ba2dbILYIp9UGShmlpbT3L1vE12/szeufO7itE/tySr+1a8iiSCSyMyB35PmAT8VQThbHOG3nDtEY/wzrQKW1naTyRgsWOwtmTQ/ZbSWU+s2SUdrSzHuCtDGGy0jI5+nsc+UDnPJQKv/AKTPfmO1bJDHyRz8jnrZb2wXtkNbLeKe6kNc+d1Ndv7M3q4R719WJkF5qHNRqhdQUPESWCyjHqAJVzGhs4soozc8iQDQytY457gePr58oa5nvp5Lp65pL6d0B9YiKtsOjhAh/FNXkWll3zQzEukZLlvyUmT6/bLpOScj1SZK2S6XSE+qrhK2W9gmQ9ck0RyUei9ces4WoZlkMoeZzkFOoS5rbfaVigb1Y8jVjPPLdNHkYyBkqVbyQRS30+auQTnAoFbbydgx9eUJ2LX2iWKwj++ttlot2SoJJ1iMj6iZAl3FWE8EkOjmOs5B+0cRVttrEAD12raZZ7g+sFLV/H0wzt/Y5auYNpGK29ikR1zJBY5geu9blE3tca5pwEjvlLjpzUiraZL+0uHngnQAoeU2q1GR4kuYcwuTMdQjVHPhlqro9CntY1BMi2sKvIZAMiVTUpk1bzSDXEmX3qQlQzfTLyd1Mgy1MnyojMWX0ZK/29j33rbJfyzn80zelMoi0q8kuoASxDk1EYEu54oVD+xCzatbGEEHsZgK/kxVsgsYgP783r7MQa/uoBRGrdaTkllqCY3l7M68oMtQBwBToHGjpLeP2qXJqGaQCycRiMCtQZXMl6+f4SXpTIItLvJKE2kiQkZZ0hjSeSG2i5XaPNmcq5ksrK2gT3K+xg0WAlQTI8ZDzu2WRKUQW0ppOPP1E2dyvtNR14cfzev9tYOR+bkL9R//xAAnEQABBAAEBwEBAQEAAAAAAAACAAEDBAUTFTQQERIUMTIzNSEiYP/aAAgBAgEBCAAvZ0wE7c2dnZ/6wuXhxIXVG05Plnd3Mij/AD5FB9o+Nw+mvI6hHqlBlifpEmZ38Zciy5E4mPmjaJyaI7tl4hYR/wBGSyzWWacDbzWsnCTMrFhooetjM5Cdyy5FlyLLkWVIsuRP7Eq3wiWI/dlhniRYizZDOqe4jVzcyKP8+RREwyAT6hXWoV1cthKDAFAOqwKxP5xqpKMUzEXf1139dWrcMkTiNQXKwHLEfsywwW/2/DkjZnF2d/ZXNvWWHizztzImEXJ9QrrUK6isQy+ify6rbeJYl92WGeJFiHwVTcxq5uTUf58iEXJ2ZuwsLsLKKlYZndRSHFIxDiBMcMRNHEchdI9jZXY2VJVnjHqKnLlzisS+7LDPEnEvDovZ1c29ZYduFMLnEYt2FhdjYTOUZpsRfk3N/Lqrt4liX3ZYX4kWIbdVNzGrm5NR/nyKD7R8X8IvZ1b2tdYfuB42tvIo/oCxKMuoDVayUDktTdamSPEjcXZhEjNma7CXbx8oZihNibU3WputTJGRGZEhozOzOtMdRBlxgCs08+RiVWtkMSsQ50fQoaGXIBqahmyEaGpyrnEo8OcDEuLsnw3m/NTVMyKONV6WTIx8ZQzIzBDhvImdEAkLiR4aDvzHTFpi0xQVYof6ylw6M3dx0xaYtLUFGKJ2J/8Aof/EACYRAAIBAwMDBAMAAAAAAAAAAAABEQIDUSExkRBBUhIgYYEyYKH/2gAIAQIBCT8AyUvgUCkUDl9mZMnkuvdQd2jIpZQ+Ch8CaHOGflV3JbZS+Cl8FLX0OaXujVvYqllD4KHwUPgofBQ+DJhHij4FqmjJkybJpjY2TvLOybMs2hjY3wJtvKMyeKFqo6rddMCmEzZKWN8DZVLx0yYR4o+DKMmTItW4KSko2HDR31FLKCn+lGhs9GeJ8e3B4s3aaKSg0dJS5MmDxXTKMmTJ5L24MPrgyjaIEmnuW1yWlyW0mxS2a+iJF9FtcltcltG9TkguDmFBXGkFUyONZLkw9oLkT2gr3cyXJhp+y4Vx6e5XOj6uJW5c2aYpTK2lhoulwuGry+lTpLpdLg/U1+xf/8QALREAAQQBAwEHBAIDAAAAAAAAAwABAgQFBhY1FBAREzIzNFESIDZBFSEiQFD/2gAIAQMBAQgAF6cE5wxd2eE4zbvjMg4d31tMRGdm1FhhBh1YMDxVVWvyeqsh7G124IPi5SuyvF8GnYItJ+5tKU4Qbvl1VddVXUSiJ3tHUOGFAUrYMBiYXSyKZmEAbM3U111NdROGT90ctiQ3gyk2Lxsrl3wJArgqiaAuqrrqq66qsuqrLqqyF6cVluStrSvHzWrvNUWl5zbIvFs4zPi7SwPFVVb/ACeqrYpFqnHHbOUW2cosFhLFI8zH1IZhYwjLSXuLKzVM1yjIIds5RbZyiw2DvVLsTFzRIDxlp5aV4+a1aSbNVg3YGcoGHKMHd4Rd8EzfymUWpiThjX+kIpmLAcNsZRbYyit4y9T/ALN3oXpQWW5K2tK8dNau89RaX5Nlm+LtLA8VWVv8nqohIiHIktx4pbjxSHqDFknGDXagbleYiaYE4b10T2rYagXKbceKW48UquZx9orCFnKfVY8rLSvHkWrvNV7R+pBD9OKwXKZVap41lSLAVyuSe48UtxYp3ZOwbIO5yaVn4k/oF6Q1luStrSvHTWrvNUWmOTWb4u0sDxVZW/yeosh7G12w80UP04LC81k1qbi5duF5SorPtzLSlqHhGrPlcSLIwg0towW0YIOlAwJCUykGAMpzwF8f8pZ+vIUR3q0gk2jBbRgm0iNADCsCAok1PRgScFHVkYwjFXD9TZKZYnPNj67hWYyzZJwu2Lv9Ba8ZXtStaqlAqGpGqVBARc2xMoK6rGqWMAou1n7nZ1HVrNGLKlmmq3bVlZTUDX6rg7aVnpbQjouq2mOcEIxAkiQdfVh4QZjbuZbuZPq74yOZt3/8Zs7s7O1PVFsEGgXdzLdzLdyyGobluDjj/wAX4/32Xx2/pfP2sn+79/b8J/193//EADERAAEDAQYDBgUFAAAAAAAAAAEAAhEDBBIxUlOSEFGxEyEyQYGRImGiwdEgQmBicf/aAAgBAwEJPwDkFUaCPmnAj5GU8NnmYTg4ecd6bDZh7R1WUrTWk7pxwBvH0X7aZWQJwaOZKrM91WZ7p4dzgymXY8bR1QmlTIEcygGMb6AKszcqzNyqNJ5ApoFYD4XqQGSX+iYGNCrM91WZ7qtT3Ks33VZnusoWoVqlcnJxg0zIWVZT1Wn+Vi9hATWbk1m5Fs3YaAVi8hoWQKLxcD3lNZuTWbk9rWgHuBmV5sLfUrVKcQ03iRxcQQ4EELkhg/7lOIl4BheJ5AEq5uXZ7lSIGYd44ZVqFapXJy0ysqynqtP8ow1oJJ+QVY7Sqx2lV4JMCQQmyDgVi0QU6GAgTEqsdpVY7Sq0vOAIhEywF7fRapX9uPMcM/3K1AjDWvBJVY7Sq52lQ+m8f6CCqwDZMAhZQtQrUK5OWm5ZVlK0/wArSd0481lC5nqszeOdZHIw4OvAJ5Y5pMEK1O2q1O2q0OcAQSIToawSSjHbklqJAMEEK1O2q1O2q1O2rwsaAJQcYJEhWQ9wA8SbF9xMKgXy4mZhUiy5PnOKp3/hIhWYtviJlWYuujGVRIuNi7KspF9pbN79FkO5US7tjN2VZyySDM8W3rhmFZSLwI8SeWuHeCFQDyPMGFZDuVkO5WT6kQ2nkajBGBTBVA88CrIdysh3KyfUgKTDiBif5F//2Q=="