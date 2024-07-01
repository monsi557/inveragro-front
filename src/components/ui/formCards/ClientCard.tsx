import ClientSearchTable from "../tables/ClientSearchDataTable";
import { useState, useEffect, type ReactElement } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import {
  Card,
  Input,
  Modal,
  Button,
  CardBody,
  ModalHeader,
  ModalFooter,
  ModalContent,
  useDisclosure,
  CardHeader,
  Select,
  SelectItem,
  // Table,
  // TableHeader,
  // TableBody,
  // TableRow,
  // TableColumn,
  // TableCell,
  // getKeyValue,
} from "@nextui-org/react";


import type { CommonSideCardProps, TClients } from "@/types";

export default function ClientSideCard({ t,
  dataCollectorFn,
  data,
  setInvoiceData,
  invoiceData,
  errors,
  indirectCosts,
  // setIndirectCosts,
  //currencyOptions,
  //currencyOptionsLoading,
  // billingType,
  // billingTypeLoading,
  paymentType,
  paymentTypeLoading,
  // projects,
  // projectsLoading,
  // projectSelector,
  // setProjectSelector,
  vouchers,
  vouchersLoading,
  voucher,
  setVoucher,
  isNew,
  //methodpaySelector,
  //setMethodpaySelector

}: CommonSideCardProps<TClients>): ReactElement {
  // Hooks
  const { isOpen, onOpenChange } = useDisclosure();

  // Input manager sampled status
  const [rnc, setRnc] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [direction, setDirection] = useState<string>("");
  const [document_type_id, setDocument_type_id] = useState<string>("");
  const [clientType, setClientType] = useState<number>(1)
  const [filterVouchers, setFilterVouchers] = useState(vouchers)

  console.log(clientType)
  // const actualizarCostosIndirectos = (propiedad: any, cantidad: any, precio: any) => {
  //  console.log(propiedad, cantidad, precio)
  //   // Crear un nuevo objeto con la misma estructura pero con los valores actualizados
  //   const total = cantidad * precio;
  //   console.log(total)
  //   const nuevosCostosIndirectos = {
  //     ...indirectCosts,
  //     [propiedad]: { cant: cantidad, price: precio, total: total, id: indirectCosts[propiedad].id }
  //   };

  //   // Actualizar el estado de los costos indirectos con el nuevo objeto creado
  //   setIndirectCosts(nuevosCostosIndirectos);

  // };
  // Functions
  function rowHandleClick(incData?: TClients) {

    setName(() => (incData && incData.name ? incData.name : ""));
    setRnc(() => (incData && incData.document ? incData.document : ""));
    setDirection(() => (incData && incData.address ? incData.address : ""));
    setPhone(() => (incData && incData.phone_number ? incData.phone_number : ""));
    setClientType(() => (incData && incData.client_type_id ? incData.client_type_id : ""))
    setDocument_type_id(() => (incData && incData.Document_Type ? incData.Document_Type.id + "" : ""));
    if (incData?.client_type_id && isNew) {
      setFilterVouchers(vouchers ? vouchers.filter((vh) => vh.voucher_type_id === incData?.client_type_id) : [])
      setVoucher(new Set([]))
    }
    console.log(incData  )
    onOpenChange();
    setInvoiceData((old: any) => ({ ...old, clientData: incData }));
    dataCollectorFn && dataCollectorFn(incData);
  }

  useEffect(() => {
    if (data) {
      setName(() => data.name ?? "");
      setRnc(() => data.document ?? "");
      setDirection(() => data.address ?? "");
      setPhone(() => data.phone_number ?? "");
      setClientType(() => data && data.client_type_id ? data.client_type_id : 1)
      setDocument_type_id(() => (data && data.Document_Type ? data.Document_Type.id + "" : ""));
      setFilterVouchers(vouchers)
    }
    setInvoiceData((old: any) => ({ ...old, indirectCosts }))
  }, [data, setInvoiceData]);

  // const rows = [
  //   {
  //     key: "technical_direction",
  //     name: "Dirección Técnica",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A",

  //   },
  //   {
  //     key: "administrative_expenses",
  //     name: "Gastos Administrativos",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A"

  //   },
  //   {
  //     key: "transport",
  //     name: "Transporte",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A"

  //   },
  //   {
  //     key: "social_security",
  //     name: "Seguro Social",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A"
  //   },
  //   {
  //     key: "reimbursable_insurance",
  //     name: "Seguros Reembolsable",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A"
  //   },
  //   {
  //     key: "tax",
  //     name: "Impuesto de ley 686",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A"
  //   },
  //   {
  //     key: "sureties",
  //     name: "Fianzas",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A"
  //   },
  //   {
  //     key: "employment_benefits",
  //     name: "Liquidacion personal y Prestaciones laborales",
  //     cant: 0,
  //     price: 0,
  //     unit: "P.A"
  //   },
  // ];

  // const columns = [
  //   {
  //     key: "name",
  //     label: t("Costos Indirectos"),
  //   },
  //   {
  //     key: "cant",
  //     label: "Cant.",
  //   },
  //   {
  //     key: "unit",
  //     label: "Unidad",
  //   },
  //   {
  //     key: "price",
  //     label: "Costo",
  //   },
  //   {
  //     key: "total",
  //     label: "Total",
  //   },
  // ];

  return (
    <>
      <div className="grid md:grid-cols-2 grid-cols-1 gap-4 mb-4">

        <Card isBlurred >
          <CardBody className="grid grid-cols-1">
            <div className="flex justify-between">
              <p className="text-xl font-medium leading-tight">{t("clie_data")}</p>
              <Button isIconOnly variant="bordered" onPress={onOpenChange}>
                <MagnifyingGlass size={20} />
              </Button>
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <Input
                readOnly
                value={name}
                errorMessage={errors?.name}
                label={t("name")}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
              />
              <Input
                readOnly
                value={rnc}
                variant="bordered"
                onChange={() => { }}
                label={t("client_doc")}
                labelPlacement="outside"
                onValueChange={() => { }}
                errorMessage={errors?.rnc}
                endContent={
                  <>
                    <label className="sr-only" htmlFor="doc_id_type">
                      Document Id Type
                    </label>
                    <select
                      disabled
                      id="doc_id_type"
                      value={document_type_id}
                      onChange={({ target: { value } }) => setDocument_type_id(value)}
                      className="border-0 rounded-md outline-none bg-background text-small"
                    >
                      <option key={1} value={1}>
                        CED
                      </option>
                      <option key={2} value={2}>
                        PASS
                      </option>
                      <option key={3} value={3}>
                        RNC
                      </option>
                    </select>
                  </>
                }
              />

              <Input
                readOnly
                value={phone}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("phone_number")}
                errorMessage={errors?.phone_number}
              />
              <Input
                readOnly
                value={direction}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("comp_address")}
              />
            </div>
          </CardBody>
        </Card>
        <Card isBlurred>
          <CardHeader className="flex justify-between px-4">
            <h4 className="text-xl font-medium leading-tight">{t("bill")}</h4>
          </CardHeader>
          <CardBody className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* <Select
              isRequired
              isDisabled={!isNew}
              variant="bordered"
              label={t("select_currency")}
              onChange={({ target: { value } }) => {
                setInvoiceData({ ...invoiceData, currency_type_id: value !== undefined ? value : 1 })
              }}
              labelPlacement="outside"
              errorMessage={errors?.currency_type_id}
              items={currencyOptions ?? []}
              isLoading={currencyOptionsLoading}
              selectedKeys={invoiceData?.currency_type_id ? String(invoiceData?.currency_type_id) : "0"}
            >

              {(item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select> */}
            {/* <Select
              isRequired
              variant="bordered"
              label={t("method_pay")}
              onChange={({ target: { value } }) => { setMethodpaySelector(value) }}
              labelPlacement="outside"
              errorMessage={errors?.method_type_id}
              selectedKeys={methodpaySelector ? String(methodpaySelector) : ""}
            >
              <SelectItem key={1} value={1}>
                Efectivo
              </SelectItem>
              <SelectItem key={2} value={2}>
                Transferencia
              </SelectItem>
              <SelectItem key={3} value={3}>
                Ck
              </SelectItem>
              <SelectItem key={4} value={4}>
                Tarjeta de credito
              </SelectItem>

            </Select> */}
            <Select
              isRequired
              variant="bordered"
              label={t("sell_type")}
              onChange={({ target: { value } }) => { setInvoiceData({ ...invoiceData, payment_type_id: value !== undefined ? value : 1 }) }}
              labelPlacement="outside"
              errorMessage={errors?.payment_type_id}
              selectedKeys={String(invoiceData?.payment_type_id)}
              items={paymentType ?? []}
              isLoading={paymentTypeLoading}

            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select>
            {/* <Select
              isRequired
              variant="bordered"
              label={t("bill_type")}
              onChange={({ target: { value } }) => {
                setInvoiceData({ ...invoiceData, billing_type_id: value })
              }}
              labelPlacement="outside"
              errorMessage={errors?.billing_type_id}
              selectedKeys={String(invoiceData?.billing_type_id)}
              defaultSelectedKeys={String(invoiceData?.billing_type_id)}
              items={billingType ?? []}
              isLoading={billingTypeLoading}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select> */}
            {/* <Select
              variant="bordered"
              label={t("projects")}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => {
                setProjectSelector(e.target.value)
              }}
              labelPlacement="outside"
              errorMessage={errors?.project_id}
              selectedKeys={[String(projectSelector)]}
              multiple={false}
              //  defaultSelectedKeys={String(invoiceData?.project_id)}
              items={projects ?? []}
              isLoading={projectsLoading}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select> */}

            {/* <div className="grid grid-cols-1" dir="ltr">
              <Input value={invoiceData?.rnc} onChange={(e) => {
                setInvoiceData({ ...invoiceData, rnc: e.target.value })
              }} label={t("rnc")} dir="rtl" labelPlacement="outside" variant="bordered" errorMessage={errors.rnc} />
            </div> */}
            {/* {Number(invoiceData?.currency_type_id) === 2 ?
              <Input type="number" value={invoiceData?.currency_rate} onChange={(e) => {
                setInvoiceData({ ...invoiceData, currency_rate: e.target.value })
              }} label={t("currency_rate")} dir="rtl" labelPlacement="outside" variant="bordered" errorMessage={errors.currency_rate} />
              : ""
            } */}
            {/* <Input
              type="date"
              label={t("invoice_date")}
              errorMessage={errors?.invoice_date}
              variant="bordered"
              onChange={(e) => {
                setInvoiceData({ ...invoiceData, invoice_date: parseDate(e.target.value) })
              }}
              labelPlacement="outside"
              value={invoiceData?.invoice_date}
            /> */}
            {/* <DatePicker className="max-w-[284px]"
               variant="bordered" 
               labelPlacement="outside"
               label={t("invoice_date")}  onChange={(e) => {
                console.log(e)
                // console.log(new Date(e.target.value))
                // console.log(new Date(e.target.value).toDateString())
                // setInvoiceData({ ...invoiceData, invoice_date: e.target.value })
              }} /> */}

            <Input
              value={invoiceData?.comment}
              onChange={(e) => {
                setInvoiceData({ ...invoiceData, comment: e.target.value })
              }}
              label={t("comentario")} dir="rtl" labelPlacement="outside" variant="bordered"
            />

{
              name !== "" ?
                <div>
                  {isNew ? <>
                    <Select
                      variant="bordered"
                      labelPlacement="outside"
                      isDisabled={!isNew}
                      label={t("vouchers")}
                      onChange={({ target: { value } }) => {
                        setVoucher(value)
                      }}
                      multiple={false}
                      errorMessage={errors?.voucher_id}
                      selectedKeys={[voucher]}
                      items={filterVouchers ?? []}

                      isLoading={vouchersLoading}
                    >
                      {(item) => <SelectItem key={item.voucher_number} >{"B010-" + (item.voucher_number).toString()}</SelectItem>}

                    </Select>
                    {/* <p className="ml-3 text-xs">comprobante: B{voucher}</p> */}
                  </> :
                    <Input readOnly
                      isDisabled={true}
                      value={voucher}
                      variant="bordered"
                      labelPlacement="outside"
                      label={t("vouchers")}
                    />

                  }

                </div> : ""
            }

          </CardBody>

        </Card>
      </div>

      {/* <Card >
        <Table aria-label="Example table with dynamic content">
          <TableHeader columns={columns}>
            {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
          </TableHeader>
          <TableBody items={rows}>
            {(item) => (
              <TableRow key={item.key}>
                {(columnKey) => {
                  if (columnKey === "total") {
                    return (
                      <TableCell>{indirectCosts[item.key]?.total}</TableCell>
                    )
                  }
                  else if (columnKey === "cant") {
                    return (
                      <TableCell>
                        <Input
                          size="sm"
                          type="number"
                          placeholder="0"
                          variant="bordered"
                          value={indirectCosts[item.key]?.cant ? indirectCosts[item.key]?.cant.toString() : 0} // Mostrar la cantidad actual de technical_direction
                          onChange={({ target: { value } }) => {
                            const nuevaCantidad = value; // Convertir el valor a un número entero
                            actualizarCostosIndirectos(item.key, nuevaCantidad, indirectCosts[item.key].price);
                          }}
                        /></TableCell>
                    )
                  }
                  else if (columnKey === "price") {
                    return (
                      <TableCell>
                        <Input
                          type="number"
                          placeholder="0.00"
                          size="sm"
                          variant="bordered"
                          value={indirectCosts[item.key]?.price ? indirectCosts[item.key].price.toString(): 0} // Mostrar el precio actual de technical_direction
                          onChange={({ target: { value } }) => {


                            const nuevoPrecio = value; // Convertir el valor a un número entero
                         console.log(nuevoPrecio, value)
                            actualizarCostosIndirectos(item.key, indirectCosts[item.key].cant, nuevoPrecio);
                          }}
                        /></TableCell>
                    )
                  }
                  else {
                    return (
                      <TableCell>{getKeyValue(item, columnKey)}</TableCell>
                    )
                  }
                }
                }
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card> */}

      <Modal
        size="2xl"
        isOpen={isOpen}
        hideCloseButton
        backdrop="blur"
        placement="auto"
        onOpenChange={onOpenChange}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-row items-center gap-2 rounded-t-lg">
                <p className="flex gap-2 capitalize">{t("search_client")}</p>
              </ModalHeader>
              <ClientSearchTable t={t} clickHandle={rowHandleClick} />
              <ModalFooter>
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
