import { AdminHomePageObject, EmployeeHomePageObject, TOTAL_APP_ROUTES } from "@/pages";
import { HOST, TOTAL_MENU_OPTIONS, offsetHorario } from "./contants.ts";
import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import Cookies from "universal-cookie";

import type { ErrorObj, FetchTypeData, IGPAP, IMenuOption, IUser, Repl, TAsyncIncResolver, TInvoice, TPayrolls, TPucharshing, TSuppliers } from "@/types";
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
    return [e?.voucher_id, e?.Client?.name, e?.invoice_date ? format(e?.invoice_date, 'dd/MM/yyyy') : '', e.subtotal ? commonPrice(e.subtotal) : 0, e?.iTbisConstruction ? commonPrice(e.iTbisConstruction) : 0, e?.iTbis ? commonPrice(e.iTbis) : 0, e?.total_ammount ? commonPrice(e?.total_ammount) : 0,]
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
      4: {
        cellWidth: 24
      },
      5: {
        cellWidth: 24
      },
      6: {
        cellWidth: 24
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

export const generateInvoiceExcel = (data: any, date: string, printInfo: any, fileName = 'data.xlsx') => {
  // Crear una hoja de trabajo (worksheet)

  let total = 0
  const worksheet = XLSX.utils.aoa_to_sheet([
    ['MIKROG INGENIERIA S.R.L', '', '', '', '', `Cliente: ${printInfo?.name ? printInfo?.name : ""}`],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 131389767', '', '', '', '', `RNC: ${printInfo?.rnc ? printInfo?.rnc : ""}`], // Fila para el subtítulo
    ['Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste'],
    ['E-Mail: mikrogingenieria@hotmail.com'],
    [],
    ["RNC", t("NCF"), t("client_name"), t("invoice_date"), t("create_time"), t("Subtotal"), t("ITB 10%"), t("ITBIS"), t("total_ammount"),], // Fila para los encabezados de columnas de datos
    ...data.map((e: TInvoice) => {
      total = Number(e?.total_ammount) + total
      return (
        [
          e?.Client?.RNC,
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

export const generatePurcharseExcel = (data: any, date: string, printInfo: any, fileName = 'data.xlsx') => {
  // Crear una hoja de trabajo (worksheet)

  let total_ammount = 0
  const worksheet = XLSX.utils.aoa_to_sheet([
    ['MIKROG INGENIERIA S.R.L', '', '', '', '', `Supplidor: ${printInfo?.name ? printInfo?.name : ""}`],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 131389767', '', '', '', '', `RNC: ${printInfo?.rnc ? printInfo?.rnc : ""}`], // Fila para el subtítulo
    ['Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste'],
    ['E-Mail: mikrogingenieria@hotmail.com'],
    [],
    ["RNC", t("NCF"), t("RNC"), t("invoice_date"), t("supli_name"), t("create_time"), t("ITBIS"), t("others"), t("total_ammount")], // Fila para los encabezados de columnas de datos
    ...data.map((e: TPucharshing) => {
      total_ammount = Number(e?.total) + total_ammount
      return (
        [
          e?.Supplier?.document,
          e?.voucher,
          e?.Supplier?.document ? e?.Supplier?.document : "",
          e?.invoice_date ? format(addMinutes(new Date(e?.invoice_date), offsetHorario), 'dd/MM/yyyy') : '',
          e?.Supplier?.name, e?.invoice_date ? format(addMinutes(new Date(e?.invoice_date), offsetHorario), 'dd/MM/yyyy') : '',
          e?.create_time ? format(addMinutes(e?.create_time ? new Date(e?.create_time) : new Date(), offsetHorario), 'dd/MM/yyyy') : '',

          e?.iTbis ? commonPrice(e.iTbis) : 0,
          e?.others ? commonPrice(e.others) : 0,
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

export const generatePayrollExcel = (data: any, date: string, fileName = 'data.xlsx') => {
  // Crear una hoja de trabajo (worksheet)

  let total = 0
  const worksheet = XLSX.utils.aoa_to_sheet([
    ['MIKROG INGENIERIA S.R.L'],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 131389767'], // Fila para el subtítulo
    ['Calle 4ta No. 10 La Esperilla, Santo Domingo Oeste'],
    ['E-Mail: mikrogingenieria@hotmail.com'],
    [],
    [t("payroll_id"), t("Employee"), t("document"), t("total_payment"), t("create_time"),], // Fila para los encabezados de columnas de datos
    ...data.map((e: TPayrolls) => {
      total = Number(e?.total_payment_ammount) + total
      return (
        [
          e?.id,
          e?.Employee?.first_name + " " + e?.Employee?.last_name,
          e?.Employee?.document,
          e?.total_payment_ammount ? commonPrice(e?.total_payment_ammount) : 0,
          e?.create_time ? format(addMinutes(e?.create_time ? new Date(e?.create_time) : new Date(), offsetHorario), 'dd/MM/yyyy') : '',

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

const img = "data:image/jpeg;base64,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"