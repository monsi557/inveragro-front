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


export default function PritnerModal({ t, billData, voucher, show, setShow, date, isItbisConstruction }: IBillingModalProps): ReactNode {
  // Hooks
  const { isOpen, onOpenChange } = useDisclosure();
  const [showtaxes, setShowtaxes] = useState(true)
  // @ts-ignore
  const img = "data:image/jpeg;base64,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"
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

   // doc.addImage(img, 'JPEG', 15, 15, 55, 13);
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
    doc.text(billData?.comment ? billData?.comment : "", 15, 2370)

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
                  <Checkbox isSelected={show} onValueChange={setShow}>
                    Costos indirectos
                  </Checkbox>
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
