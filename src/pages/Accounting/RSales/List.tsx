import { Key, ReactNode, useCallback, useEffect, useMemo, useState } from "react";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Button, Select, SelectItem, useDisclosure, ModalFooter, Modal, ModalContent, ModalHeader, ModalBody, Tooltip, Spinner } from "@nextui-org/react";


import { commonPrice, generateInvoiceExcel, offsetHorario, printReport, useLang, useTablePagination } from "@/utils";

import { useNavigate } from "react-router-dom";
import { reportSales } from "@/api/invoicing";
import SelectMonth from "@/components/common/SelectMonth";
import SelectDay from "@/components/common/SelectDay";
import SelectYear from "@/components/common/SelectYear";
import { getClientByCompanySelector, getClientServicesandProduct, getSelectorCompanyList, } from "@/api/selector";
import { useQuery } from "@tanstack/react-query";
import { addMinutes, format } from "date-fns";
import { es } from 'date-fns/locale';
import { GTableHeader, TInvoice } from "@/types";
//import { useNavigate } from "react-router-dom";


export default function App() {

  const { isOpen, onOpen, onOpenChange } = useDisclosure();
  // Internal State
  const [page, setPage] = useState(1);
  const [queryValue, setQueryValue] = useState({
    start_day: 1,
    start_mounth: 10,
    start_year: 1700,
    end_day: 1,
    end_mounth: 1,
    end_year: 3025,
    project_id: undefined,
    client_id: undefined,
    company_id: undefined,
    product_id: undefined
  });
  // Hooks
  const nav = useNavigate();
  const { t } = useLang();
  const [tableData, setTableData] = useState<TInvoice[]>([])


  // Internal State


  const [showingItems,] = useState(10);


  // Queryed Hooks
  const { flatData, refetch, isFetching } = useTablePagination<any>({
    queryKey: ["PayrollCommonList", queryValue],
    queryCaller: (pageParam: number) => reportSales(pageParam, queryValue),
  });

  const { data: company, isLoading: companyLoading } = useQuery({
    queryKey: ["select-companySelector"],
    queryFn: getSelectorCompanyList,
  });

  const companyo = queryValue.company_id ? company?.find((pj: any) => pj.id === Number(queryValue?.company_id)) : undefined

  const { data: clients, isLoading: clientsLoading, refetch: refechClient } = useQuery({
    queryKey: [`Client-${companyo}`],
    queryFn: () => getClientByCompanySelector(companyo?.id),
  })

  const cliento = queryValue?.client_id ? clients?.find((pj: any) => pj.id === Number(queryValue?.client_id)) : undefined


  const { data: products, isLoading: productsLoading, refetch: refechProducts } = useQuery({
    queryKey: [`select-productsSelector-${cliento}`],
    queryFn: () => getClientServicesandProduct(cliento?.id) 
  })


  // Constants

  //const pages: number = Math.ceil(flatData.data.length / showingItems);

  // Functions

  const handleDownload = () => {
    const date = format(addMinutes(new Date(), offsetHorario), 'dd/MM/yyyy')
    generateInvoiceExcel(tableData, date, `Facturas-${date}.xlsx`);
  };

  function rowClickHandler(k: Key) {
    nav(`/Invoicing/${JSON.stringify({ val: k })}`, { preventScrollReset: true });
  }

  const modalData = (data: TInvoice[]) => {
    setTableData(data)

    onOpen()
  }


  // useEffect(() => {
  //   if (tableData.length > 0) {
  //     onOpen()
  //   }
  // }, [tableData]);

  useEffect(() => {
    refechClient()
  }, [companyo])

  useEffect(() => {
    refechProducts()
  }, [cliento])


  function voidRefetch() {
    refetch();
    setPage(1);
  }

  // Memo Based Components
  const items = useMemo(() => {
    const base = (page - 1) * showingItems;
    return flatData.slice(base, base + showingItems);
  }, [page, flatData, showingItems]);


  let total = 0
  const elemets = (items.map((item) => {
    const nombreDelMes = format(new Date(2024, Number(item?.mounth), - 1, 1), 'MMMM', { locale: es });
    const toPrint = [item?.year, nombreDelMes, commonPrice(Number(item.total))]
    total = Number(item.total) + total
    return toPrint
  }))


  const changeFilter = (propiedad: any, value: any) => {
    // Crear un nuevo objeto con la misma estructura pero con los valores actualizados

    const payloadata = {
      ...queryValue,
      [propiedad]: value
    };
    setQueryValue(payloadata);
  }


  const renderCell = useCallback((item: any, columnKey: Key) => {
    switch (columnKey) {
      case "Items":
        return <p className="text-center">{item.Items}</p>
      case "Created_by":
        return <p className="text-center">{item[columnKey]?.first_name + " " + item[columnKey]?.last_name}</p>;

      case "Client":
        return <p className="text-center">{item[columnKey]?.name}</p>;

      case "Billing_type":
        return <p className="text-center">{item[columnKey]?.name}</p>;

      case "Payment_type":
        return <p className="text-center">{t(item[columnKey]?.name)}</p>;

      case "invoice_date":
        const invoiceDate = addMinutes(new Date(item[columnKey]), offsetHorario)
        // @ts-ignore
        return <p className="text-center"> {item[columnKey] ? format(invoiceDate, 'dd/MM/yyyy') : ""}</p>;

      case "create_time":
        const fechaConOffset = addMinutes(item.create_time ? new Date(item?.create_time) : new Date(), offsetHorario)
        // @ts-ignore
        return <p> {item[columnKey] ? format(fechaConOffset, 'dd/MM/yyyy') : ""}</p>;
      case "total_ammount":
        return <p className="text-center">{item[columnKey] ? commonPrice(Number(item[columnKey])) : 0}</p>

      case "actions":
        return (
          <div className="relative flex items-center gap-2">
            <Button onPress={() => modalData(item.invoice)}>
              <Tooltip content={t("Detalle")}>
                <span className="text-lg text-default-400 cursor-pointer active:opacity-50">
                  <svg
                    aria-hidden="true"
                    fill="none"
                    focusable="false"
                    height="1em"
                    role="presentation"
                    viewBox="0 0 20 20"
                    width="1em"

                  >
                    <path
                      d="M12.9833 10C12.9833 11.65 11.65 12.9833 10 12.9833C8.35 12.9833 7.01666 11.65 7.01666 10C7.01666 8.35 8.35 7.01666 10 7.01666C11.65 7.01666 12.9833 8.35 12.9833 10Z"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                    />
                    <path
                      d="M9.99999 16.8916C12.9417 16.8916 15.6833 15.1583 17.5917 12.1583C18.3417 10.9833 18.3417 9.00831 17.5917 7.83331C15.6833 4.83331 12.9417 3.09998 9.99999 3.09998C7.05833 3.09998 4.31666 4.83331 2.40833 7.83331C1.65833 9.00831 1.65833 10.9833 2.40833 12.1583C4.31666 15.1583 7.05833 16.8916 9.99999 16.8916Z"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                    />
                  </svg>
                </span>
              </Tooltip>
            </Button>

            {/*    <Tooltip content="Edit user">
              <span className="text-lg text-default-400 cursor-pointer active:opacity-50">
                <EditIcon />
              </span>
            </Tooltip>
            <Tooltip color="danger" content="Delete user">
              <span className="text-lg text-danger cursor-pointer active:opacity-50">
                <DeleteIcon />
              </span>
            </Tooltip> */}
          </div>
        );
      case "mounth":
        // console.log(item[columnKey])
        const nombreDelMes = format(new Date(2024, Number(item?.mounth), - 1, 1), 'MMMM', { locale: es });
        return <p>{nombreDelMes}</p>

      case "total":
        return <p>{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>

      default:
        return <p >{item[columnKey as keyof typeof item] as ReactNode}</p>;
    }
  }, []);

  //const projecto = queryValue?.project_id ? projects?.find((pj) => pj.id === Number(queryValue?.project_id)) : undefined
  const columns: GTableHeader<TInvoice> = [
    { name: t("NCF"), uid: "voucher_id", },
    { name: t("client_name"), uid: "Client", },
    { name: t("billing_type"), uid: "Billing_type", },
    { name: t("total_ammount"), uid: "total_ammount", },
    // { name: t("has_discount"), uid: "total_discount", },
    { name: t("created_by"), uid: "Created_by", },
    { name: t("invoice_date"), uid: "invoice_date", },
    { name: t("create_time"), uid: "create_time", },
    { name: t("pay_type"), uid: "Payment_type", className: "text-center" },

  ];

  return (<>
    <div>
      <p className="text-xl font-medium leading-tight">{t("report_sales")}
      </p>

    </div>
    <div >

      <div className="grid grid-cols-1 gap-2 md:grid-cols-3">

        <Select

          className=""
          variant="bordered"
          label={t("company")}

          labelPlacement="outside"
          // errorMessage={formState.errors?.project_id?.message}
          items={company ?? []}
          isLoading={companyLoading}
          onChange={(e) => { changeFilter("company_id", e.target.value) }}
        // {...register("project_id", { onChange: ({ target: { value: v } }) => setSelectedProject(+v) })}
        // selectedKeys={[(projectId ?? 1).toString()]}
        >
          {
            (item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}

        </Select>

        <Select

          className=""
          variant="bordered"
          label={t("client")}

          labelPlacement="outside"
          // errorMessage={formState.errors?.project_id?.message}
          items={clients ?? []}
          isLoading={clientsLoading}
          onChange={(e) => changeFilter("client_id", e.target.value)}
        // {...register("project_id", { onChange: ({ target: { value: v } }) => setSelectedProject(+v) })}
        // selectedKeys={[(projectId ?? 1).toString()]}
        >

          {(item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
        </Select>
        <Select

          className=""
          variant="bordered"
          label={t("item")}

          labelPlacement="outside"
          // errorMessage={formState.errors?.project_id?.message}
          items={products ?? []}
          isLoading={productsLoading}
          onChange={(e) => changeFilter("product_id", e.target.value)}
        // {...register("project_id", { onChange: ({ target: { value: v } }) => setSelectedProject(+v) })}
        // selectedKeys={[(projectId ?? 1).toString()]}
        >

          {(item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
        </Select>
      </div>
      <section className="grid grid-cols-3 gap-3 my-3 ">
        <SelectDay label={t("start_day")} name="start_day" setValue={changeFilter} />
        <SelectMonth name="start_mounth" setValue={changeFilter} />
        <SelectYear name="start_year" setValue={changeFilter} />

      </section>
      <section className="grid grid-cols-3 gap-3 my-3 ">
        <SelectDay label={t("end_day")} name="end_day" setValue={changeFilter} />
        <SelectMonth name="end_mounth" setValue={changeFilter} />
        <SelectYear name="end_year" setValue={changeFilter} />

      </section>
    </div>
    <Button color="primary" onPress={voidRefetch} className="my-4 mr-4" variant="ghost">
      {t("search")}
    </Button>
    <Button color="success"
      onPress={() => printReport({
        head: [[t("year"), t("month"), t("total")]],
        body: elemets,
        client: cliento,
        total: total,
        name: t("report_sales")
      })}
      className="my-4" variant="ghost">
      {t("print")}
    </Button>
    <Table
      aria-label="Report sales Table"

    // bottomContent={
    //   <div className="flex w-full justify-center">
    //     <Pagination
    //       isCompact
    //       showControls
    //       showShadow
    //       color="secondary"
    //       page={page}
    //       total={pages}
    //       onChange={(page) => setPage(page)}
    //     />
    //   </div>
    // }
    // classNames={{
    //   wrapper: "min-h-[422px]",
    // }}
    >
      <TableHeader>
        <TableColumn key="year">{t("year")}</TableColumn>
        <TableColumn key="mounth">{t("month")}</TableColumn>
        {
          <TableColumn key="Items">{queryValue.product_id ? t("quantity_items") : ""}</TableColumn>
        }
        <TableColumn key="total">{queryValue.product_id ? t("total_sale_item") : t("total")}</TableColumn>
        <TableColumn key="actions">{t("invoices")}</TableColumn>
      </TableHeader>
      <TableBody items={items}>
        {(item) => (
          <TableRow key={item.key}>
            {(columnKey) => {
              if (columnKey === "Items") {

                return <TableCell>{queryValue.product_id ? renderCell(item, columnKey) : ""}</TableCell>
              }
              return (<TableCell>{renderCell(item, columnKey)}</TableCell>)
            }
            }
          </TableRow>
        )}
      </TableBody>
    </Table>
    <Modal isOpen={isOpen} onOpenChange={onOpenChange} size="5xl">
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex gap-1">
              <div>
                <p>
                  {t("invoices")}
                </p>
                <br />
                <div className="flex gap-2">
                  {/* <Button>PDF</Button> */}
                  <Button onPress={handleDownload}>XLSX</Button>
                </div>

              </div>
            </ModalHeader>
            <ModalBody>
              <Table
                isCompact
                onRowAction={rowClickHandler}
                // onRowAction={goSeeDetails}
                // bottomContent={bottomContent}
                bottomContentPlacement="outside"
                aria-label="Client's Invoices Table"
                classNames={{ wrapper: "max-h-[390px]" }}
              >
                <TableHeader columns={columns}>
                  {(column) => (
                    <TableColumn key={column.uid} className={column.className}>
                      {column.name}
                    </TableColumn>
                  )}
                </TableHeader>
                <TableBody items={tableData} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_inv")}>
                  {(item) => (
                    <TableRow key={item.id}>
                      {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
                    </TableRow>
                  )}
                </TableBody>
              </Table>

            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onClose}>
                {t("Cerrar")}
              </Button>
            </ModalFooter>

          </>
        )}
      </ModalContent>
    </Modal>
  </>
  );
}
