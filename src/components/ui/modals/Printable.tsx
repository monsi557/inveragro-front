import { Printer } from "@phosphor-icons/react";
import { generateSerial } from "@/utils";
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
  CardHeader,
  CardBody,
} from "@nextui-org/react";

import type { IBillingModalProps } from "@/types";
import { ReactNode } from "react";

export default function PritnerModal({ t, billData }: IBillingModalProps): ReactNode {
  // Hooks
  const { isOpen, onOpenChange } = useDisclosure();

  // Ref's
  //const printvoice = useRef<HTMLDivElement>(null);

  async function doPress() {

   // const element = printvoice.current;
    // console.log(element)
    // if (element) {
    //   const pdf = new jsPDF({ unit: "px" });
    //   const pdfmade = pdf.html(element, { html2canvas: { scale: 0.5 } });
    //   await pdfmade.save(`${new Date()}.pdf`);
    // }
    const doc = new jsPDF()

    // It can parse html:
    // <table id="my-table"><!-- ... --></table>
    //autoTable(doc, { html: '#my-table' })
    
    // Or use javascript directly:
    autoTable(doc, {
      head: [Object.keys(billData?.content !== undefined ? billData?.content[0] : [{}])],
      body: [
       Object.values(billData?.content !== undefined ? billData?.content[0] : [{}]),
        // ...
      ],
    })
    
    doc.save('table.pdf')
  }

 

  const rows = billData?.content;

  const columns = [
    { label: t("quantity"), key: "quantity", },
    { label: t("name"), key: "name" },
    { label: t("desc"), key: "description" },
    { label: t("price"), key: "singlePrice", className: "text-end" },
    { label: t("import"), key: "total", className: "text-end" },
  ];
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
                <Card>
                  <CardHeader>
                    Costos
                  </CardHeader>
                  <CardBody>
                    subtotal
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
