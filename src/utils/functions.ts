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
    const ttPaths = curr.children.map((x) => ({ filteredId: (`${curr.path}/`) + x.path, ...x }));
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
export function sanitize<G extends {}>(data: any, parser?: Function, cleanProps?: Array<string>): any {
  let parsedData = {};
  Object.entries<any>(data).forEach(([prop, value]) =>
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
  client?: any;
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
  doc.addImage(img, 'JPEG', 7, 5, 45, 45);
  doc.setFontSize(10);

  // doc.text(`Comprobante: ${"B" + String(voucher)}`, 155, 10)


  doc.text(`Fecha: ${format(date, 'dd/MM/yyyy')}`, 150, 25);
  //doc.text(`Valida hasta: ${fechaVencimiento}`, 140, 30);



  //doc.text("Factura con credito fiscal:", 15, 40);
  doc.text(`NCF:  ${voucher}`, 105, 40);

  doc.text("INVERAGRO", 15, 45);
  doc.text(`SUPLIDOR: ${clientData?.name}`, 105, 45);

  doc.text("RNC: 130739692", 15, 50);
  doc.text(`DOC: ${clientData?.document}`, 105, 50);

  doc.text("C/Manuel Garcia Costa 150 Hato Nuevo Factoria KM. 22", 15, 55);
  doc.text(`CONTACTO: ${clientData?.contact_phone}`, 105, 55);

  doc.text("E-Mail: ", 15, 60);
  doc.text(`E-Mail: ${clientData?.email}`, 105, 60);

  doc.text("Tel.: (809) 537-3039", 15, 65);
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
  doc.addImage(img, 'JPEG', 7, 5, 45, 45);
  doc.setFontSize(10);

  doc.text("INVERAGRO", 15, 45);

  doc.text("RNC: 130739692", 15, 50);

  doc.text("C/Manuel Garcia Costa 150 Hato Nuevo Factoria KM. 22", 15, 55);

  doc.text("E-Mail: ", 15, 60);

  doc.text("Tel.: (809) 537-3039", 15, 65);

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
  doc.addImage(img, 'JPEG', 7, 5, 45, 45);
  doc.setFontSize(10);

  doc.text("INVERAGRO", 15, 45);

  doc.text("RNC: 130739692", 15, 50);

  doc.text("C/Manuel Garcia Costa 150 Hato Nuevo Factoria KM. 22", 15, 55);

  doc.text("E-Mail: ", 15, 60);

  doc.text("Tel.: (809) 537-3039", 15, 65);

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


export function printReport({ head, body, project, client, total, name }: PrinType) {
  const doc = new jsPDF()
  doc.addImage(img, 'JPEG', 7, 5, 45, 45);
  doc.setFontSize(10);

  doc.text("INVERAGRO", 15, 45);

  if (project) {
    doc.text(`PROYECTO: ${project.name}`, 105, 45);

  }
  if (client) {
    doc.text(`Cliente: ${client.name}`, 105, 45);

  }


  doc.text("RNC: 130739692", 15, 50);

  doc.text("C/Manuel Garcia Costa 150 Hato Nuevo Factoria KM. 22", 15, 55);

  doc.text("E-Mail: ", 15, 60);

  doc.text("Tel.: (809) 537-3039", 15, 65);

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
    ['INVERAGRO', '', '', '', '', `Cliente: ${printInfo?.name ? printInfo?.name : ""}`],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 130739692', '', '', '', '', `RNC: ${printInfo?.rnc ? printInfo?.rnc : ""}`], // Fila para el subtítulo
    ['C/Manuel Garcia Costa 150 Hato Nuevo Factoria KM. 22'],
    ['E-Mail: '],
    [],
    ["RNC", t("NCF"), t("client_name"), t("invoice_date"), t("create_time"), t("Subtotal"), t("ITB 10%"), t("ITBIS"), t("total_ammount"),], // Fila para los encabezados de columnas de datos
    ...data.map((e: TInvoice) => {
      total = Number(e?.total_ammount) + total
      console.log(e?.Client)
      return (
        [
          e?.Client?.document,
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
    ['INVERAGRO', '', '', '', '', `Supplidor: ${printInfo?.name ? printInfo?.name : ""}`],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 130739692', '', '', '', '', `RNC: ${printInfo?.rnc ? printInfo?.rnc : ""}`], // Fila para el subtítulo
    ['C/Manuel Garcia Costa 150 Hato Nuevo Factoria KM. 22'],
    ['E-Mail: '],
    [],
    [t("NCF"), t("RNC"), t("invoice_date"), t("supli_name"), t("create_time"), t("ITBIS"), t("others"), t("total_ammount")], // Fila para los encabezados de columnas de datos
    ...data.map((e: TPucharshing) => {
      total_ammount = Number(e?.total) + total_ammount
      return (
        [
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
    ['INVERAGRO'],  // Fila para el título
    [`FECHA: ${date}`],
    ['RNC: 130739692'], // Fila para el subtítulo
    ['C/Manuel Garcia Costa 150 Hato Nuevo Factoria KM. 22'],
    ['E-Mail: '],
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

const img = "data:image/jpeg;base64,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AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARHklEeSQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAf/Z"