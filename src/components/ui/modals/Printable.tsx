import { Printer } from "@phosphor-icons/react";
import { commonPrice, generateSerial } from "@/utils";
// import { Invoice } from "@/components";
import jsPDF from "jspdf";
import 'jspdf-autotable'
import autoTable from 'jspdf-autotable'
import {
  Modal,
  Button,
  Tooltip,
  ModalBody,
  ModalFooter,
  ModalHeader,
  ModalContent,
  useDisclosure,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  getKeyValue,
  Card,
  Checkbox,
  //CardHeader,
  CardBody,
} from "@nextui-org/react";

import type { IBillingModalProps } from "@/types";
import { ReactNode, useState } from "react";
import { format, addMinutes } from 'date-fns';


export default function PritnerModal({ t, billData, voucher, show,  date, isItbisConstruction }: IBillingModalProps): ReactNode {
  // Hooks
  const { isOpen, onOpenChange } = useDisclosure();
  const [showtaxes, setShowtaxes] = useState(true)
  // @ts-ignore
  const img = "data:image/jpeg;base64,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AAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAIhKsoAAAAAAAAAAAAAAAAAAAAAAAAAiEqygAAAAAAAAAAAAAAAAAAAAAAAACISrKAAAAAAAAAAAAAAAAAAAAAAAAAP/EABoBAQACAwEAAAAAAAAAAAAAAAAFBgEDBAL/2gAIAQIQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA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"
  // Ref's
  //const printvoice = useRef<HTMLDivElement>(null);
  const rows = billData?.content;

  const columns = [
    { label: t("quantity"), key: "quantity", },
    { label: t("name"), key: "name" },
    // { label: t("desc"), key: "description" },
    { label: t("price"), key: "singlePrice", className: "text-end" },
    { label: t("import"), key: "total", className: "text-end" },
  ];

  const rows2 = [
    {
      key: "technical_direction",
      name: "Dirección Técnica",
      cant: billData?.indirectCosts?.technical_direction?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.technical_direction?.price,
      total: billData?.indirectCosts?.technical_direction?.total,

    },
    {
      key: "administrative_expenses",
      name: "Gastos Administrativos",
      cant: billData?.indirectCosts?.administrative_expenses?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.administrative_expenses?.price,
      total: billData?.indirectCosts?.administrative_expenses?.total,

    },
    {
      key: "transport",
      name: "Transporte",
      cant: billData?.indirectCosts?.transport?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.transport?.price,
      total: billData?.indirectCosts?.transport?.total,

    },
    {
      key: "social_security",
      name: "Seguro Social",
      cant: billData?.indirectCosts?.social_security?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.social_security?.price,
      total: billData?.indirectCosts?.social_security?.total,
    },
    {
      key: "reimbursable_insurance",
      name: "Seguros Reembolsable",
      cant: billData?.indirectCosts?.reimbursable_insurance?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.reimbursable_insurance?.price,
      total: billData?.indirectCosts?.reimbursable_insurance?.total,
    },
    {
      key: "tax",
      name: "Impuesto de ley 686",
      cant: billData?.indirectCosts?.tax?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.tax?.price,
      total: billData?.indirectCosts?.tax?.total
    },
    {
      key: "sureties",
      name: "Fianzas",
      cant: billData?.indirectCosts?.sureties?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.sureties?.price,
      total: billData?.indirectCosts?.sureties?.total
    },
    {
      key: "employment_benefits",
      name: "Liquidacion personal",
      cant: billData?.indirectCosts?.employment_benefits?.cant,
      unit: "P.A",
      price: billData?.indirectCosts?.employment_benefits?.price,
      total: billData?.indirectCosts?.employment_benefits?.total
    },
  ];

  const columns2 = [
    {
      key: "name",
      label: t("Costos Indirectos"),
    },
    {
      key: "cant",
      label: "Cantidad",
    },
    {
      key: "unit",
      label: "Unidad",
    },
    {
      key: "price",
      label: "Costo",
    },
    {
      key: "total",
      label: "Total",
    },
  ];

  function reemplazarUltimosNumeros(nuevoValor: any) {
    const vlength = nuevoValor.length
    const cadena = "B0100000000"
    if (vlength == 1) {
      return cadena.replace(/\d{1}$/, nuevoValor);
    }
    if (vlength == 2) {
      return cadena.replace(/\d{2}$/, nuevoValor);
    }
    if (vlength == 3) {
      return cadena.replace(/\d{3}$/, nuevoValor);
    }
    if (vlength == 4) {
      return cadena.replace(/\d{4}$/, nuevoValor);
    }


  }

  function reemplazarPrimerosCaracteres(cadena: any, nuevoValor: any) {
    console.log(cadena)
    return nuevoValor + cadena.slice(3);
  }
  let numVoucher = reemplazarUltimosNumeros(voucher)

  const currency = billData?.currency_type_id
  let fechaVencimiento = "31/12/2025"
  if (Number(voucher) >= 404 && Number(voucher) <= 431) {
    fechaVencimiento = "31/12/2024"
  }

  let clienName = ""
  let spaces = 0
  function addNewlines(text: string, interval: number) {
    let result = '';
    let lines = 0
    for (let i = 0; i < text.length; i += interval) {

      result += text.slice(i, i + interval) + '\n';
      lines = Math.floor(Number(text.length / interval))

    }
    clienName = result
    spaces = lines
    return
  }

  addNewlines(billData?.clientData?.name ? billData?.clientData?.name : "", 36)

  function wrapText(text: string, maxLength: number) {
    let lines = [];
    let words = text.split(" ");
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
      if (currentLine.length + words[i].length + 1 <= maxLength) {
        currentLine += " " + words[i];
      } else {
        lines.push(currentLine);
        currentLine = words[i];
      }
    }
    lines.push(currentLine);
    return lines;
  }



  async function doPress() {

    const doc = new jsPDF()
    const it = billData?.content !== undefined ? billData?.content.map((e) => {
      //const { itemId, id, ...rest } = e;
      const toPrint = [e.id, e?.name, e?.description, e?.quantity, commonPrice(Number(e.singlePrice)), commonPrice(Number(e.total))]
      // console.log(rest)
      return toPrint
    }) : []


    const inv = billData?.content !== undefined ? rows2.map((e) => {
      // const { key, ...rest } = e; // Desestructurar el objeto, excluyendo la propiedad "key"
      const toPrint = [e.name, e.cant, e.unit, commonPrice(Number(e.price)), commonPrice(Number(e.total))]
      return toPrint;
    }) : []

    // const fecha = new Date(date);


    let fechaFormateada = date
    if (typeof date === "string") {
      const offsetHorario = 240
      const fechaConOffset = addMinutes((date), offsetHorario);

      fechaFormateada = format(fechaConOffset, 'dd/MM/yyyy');


    } else {
      console.log(date.day + "/" + date.month + "/" + date.year)
      fechaFormateada = date.day + "/" + date.month + "/" + date.year
    }
    console.log(fechaFormateada)
    // Formatear la fecha al formato "dd/mm/yyyy"
    // const fechaFormateada = format(date, 'dd/MM/yyyy');



    let Voucher = ""
    if (billData?.clientData?.client_type_id === 1) {
      Voucher = reemplazarPrimerosCaracteres(numVoucher, "B01")
    } else if (billData?.clientData?.client_type_id === 2) {
      Voucher = reemplazarPrimerosCaracteres(numVoucher, "B14")
    } else if (billData?.clientData?.client_type_id === 3) {
      Voucher = reemplazarPrimerosCaracteres(numVoucher, "B15")
    }



    doc.addImage(img, 'JPEG', 15, 15, 55, 13);
    doc.setFontSize(10);

    // doc.text(`Comprobante: ${"B" + String(voucher)}`, 155, 10)


    doc.text(`Fecha: ${fechaFormateada}`, 150, 25);
    doc.text(`Valida hasta: ${fechaVencimiento}`, 140, 30);



    doc.text("Factura con credito fiscal:", 15, 40);
    doc.text(`NCF:  ${Voucher}`, 105, 40);

    doc.text("NOMBRE DE COMPAÑIA S.R.L", 15, 45);
    doc.text(`CLIENTE: ${clienName}`, 105, (45 + spaces));

    doc.text("RNC: 130000000", 15, 50);
    doc.text(`RNC: ${billData?.clientData?.document}`, 105, 50);

    doc.text("Calle 4ta No. 10 La locacion, Santo Domingo Oeste", 15, 55);
    doc.text(`CONTACTO: ${billData?.clientData?.contact_name !== undefined ? billData?.clientData?.contact_name : ""}`, 105, 55);

    doc.text("E-Mail: correo@hotmail.com", 15, 60);
    doc.text(`E-Mail: ${billData?.clientData?.contact_email !== undefined ? billData?.clientData?.contact_email : ""}`, 105, 60);

    doc.text("Tel.: 829-000-0000; Cel: 829-000-0000", 15, 65);
    doc.text(`Tel: ${billData?.clientData?.phone_number}`, 105, 65);

    autoTable(doc, {
      tableWidth: 182,
      headStyles: { fillColor: "#8B0000", textColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, lineColor: "#a1491d", fontSize: 7 },
      bodyStyles: { fillColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, cellWidth: "wrap" },
      columnStyles: {
        0: {
          cellWidth: 15
        },
        1: {
          cellWidth: 75
        },
        2: {
          cellWidth: 15
        },
        3: {
          minCellWidth: 15
        },
        4: {
          minCellWidth: 29

        },
        5: {
          minCellWidth: 29
        },


      },
      theme: "plain",
      margin: { top: 80, bottom: 0 },
      head: [["Partida", "Descripción", "Unidad", "Cantidad", "P.U", "Valor"]],
      body: it
    })

    if (show) {
      autoTable(doc, {

        headStyles: { fillColor: "#8B0000", textColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.3 }, lineColor: "#a1491d", fontSize: 7 },
        bodyStyles: { fillColor: "#fff", lineWidth: { left: 0.3, right: 0.3, bottom: 0.2 }, cellWidth: "wrap" },
        margin: { top: 0 },
        theme: "plain",
        head: [["Costos Indirectos", "Cantidad", "Unidad", "Costo", "Total"]],
        body: inv

      })
    }
    doc.setFontSize(8);
    doc.text("Datos Bancarios", 15, 215)
    doc.text("Banco Popular Dominicano", 15, 220)
    doc.text("Cuenta corriente en pesos  no. 796212702", 15, 225)
    doc.text("Cuenta en dólares de ahorro no. 817649916", 15, 230)
    doc.text(billData?.comment ? wrapText(billData?.comment, 87) : "", 15, 237)

    doc.setFontSize(10.5);

    // doc.text(`Moneda: ${currency === 1 ? "DOP" : "US"}`, 145, 250)
    doc.text("Descuentos:", 145, 255)
    doc.text(billData?.total_discount !== undefined ? String(billData?.total_discount) : "0", 170, 255)




    doc.text("Sub-total:", 145, 260)
    doc.text(String(billData?.subTotal), 170, 260)
    //font
    doc.setFontSize(8);

    if (showtaxes) {
      doc.text(t("ITBIS"), 35, 265)
      doc.text(t("% 18"), 110, 265)
      doc.text(String(billData?.iTbis), 170, 265)
    }

    if (isItbisConstruction) {
      doc.text(t("ITBIS de la Dirección Técnica, De acuerdo norma 7-07"), 35, 270)
      doc.text(t("% 10"), 110, 270)
      doc.text(billData?.iTbisConstruction ? String(billData?.iTbisConstruction) : "0", 170, 270)
    }

    //font
    doc.setFont("", "", 700)

    // doc.setDrawColor(100, 0, 0);
    doc.line(15, 275, 190, 275)


    doc.setLineWidth(0.4);
    // doc.line(14.1, 80, 14.1, 100);
    // doc.line(196, 80, 196, 100);

    doc.setFontSize(11);
    doc.text("TOTAL A PAGAR:", 110, 280)
    doc.text(`${currency === 1 ? "DOP" : "US"} ${String(billData?.total)}`, 170, 280)

    doc.save(`factura(${numVoucher}-${fechaFormateada}).pdf`)
  }





  return (
    <>
      <Tooltip content={t("print_invoc")} showArrow placement="top">
        <Button onPress={onOpenChange} variant="ghost" size="md">
          {t("print")}
          <Printer size={20} />
        </Button>
      </Tooltip>

      <Modal
        size="4xl"
        isOpen={isOpen}
        hideCloseButton
        backdrop="blur"
        placement="auto"
        scrollBehavior="inside"
        onOpenChange={onOpenChange}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-row items-center gap-2 border-b rounded-t-lg border-foreground">
                <div className="flex gap-2 capitalize">
                  <Printer size={20} className="mt-1" />
                  {t("invioc")} # {generateSerial(t("invoc"), billData?.BillingId)}
                </div>
              </ModalHeader>

              <ModalBody className="bg-white">


                {/* <div ref={printvoice}><Invoice t={t} billData={billData} /></div> */}
                <Table aria-label="Example table with dynamic content">
                  <TableHeader columns={columns}>
                    {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
                  </TableHeader>
                  <TableBody items={rows}>
                    {(item) => (
                      <TableRow key={item.id}>
                        {(columnKey) => <TableCell>{getKeyValue(item, columnKey)}</TableCell>}
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                <div className="flex gap-x-1">
                  <Checkbox isSelected={showtaxes} onValueChange={setShowtaxes} className="mr-2">
                    Mostrar Impuestos
                  </Checkbox>
                  {/* <Checkbox isSelected={show} onValueChange={setShow}>
                    Costos indirectos
                  </Checkbox> */}
                </div>

                {show ? <Table aria-label="Example table with dynamic content">
                  <TableHeader columns={columns2}>
                    {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
                  </TableHeader>
                  <TableBody items={rows2}>
                    {(item) => (
                      <TableRow key={item.key}>
                        {(columnKey) => {
                          // if (columnKey === "cant") {
                          //   return (
                          //     <TableCell>{billData?.indirectCosts[item.key].cant}</TableCell>
                          //   )
                          // } if (columnKey === "price") {
                          //   return (
                          //     <TableCell>{billData?.indirectCosts[item.key].price}</TableCell>
                          //   )
                          // }
                          // if (columnKey === "total") {
                          //   return (
                          //     <TableCell>{billData?.indirectCosts[item.key].price * billData?.indirectCosts[item.key].cant}</TableCell>
                          //   )
                          // }
                          // else {
                          return (
                            <TableCell>{getKeyValue(item, columnKey)}</TableCell>
                          )
                          // }

                        }}
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
                  : ""}

                <Card className="min-h-fit">
                  {/* <CardHeader>
                   
                  </CardHeader> */}
                  <CardBody>
                    Descuento: {billData?.total_discount ?? 0}
                    <br />
                    Subtotal: {billData?.subTotal ?? 0}
                    <br />
                    ITbis: {billData?.iTbis ?? 0}
                    <br />
                    Total: {billData?.total}
                  </CardBody>
                </Card>
              </ModalBody>

              <ModalFooter className="border-t border-foreground">
                <Button color="success" variant="flat" onPress={doPress}>
                  {t("print_invoc")}
                </Button>
                <Button color="danger" variant="flat" onPress={onClose}>
                  {t("cancel")}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
