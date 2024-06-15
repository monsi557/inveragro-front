import { type ReactNode, type Key, useState, useMemo, useCallback } from "react";
import { ArrowsClockwise, FunnelSimple, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { DropdownIconClasses, commonPrice, generateInvoiceExcel, offsetHorario, printTableinvoice, useLang, useTablePagination } from "@/utils";
import { getCreditInvoice, updateMethodPay } from "@/api/invoicing";
import { useNavigate } from "react-router-dom";
import { IconDropdown, PopTableFilter } from "@/components";
import {
  Input,
  Table,
  Button,
  Spinner,
  TableRow,
  TableBody,
  TableCell,
  Pagination,
  TableColumn,
  TableHeader,
  Tabs,
  Tab,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Select,
  SelectItem,
} from "@nextui-org/react";
import { addMinutes, format } from 'date-fns';

import type { GTableHeader, TInvoice } from "@/types";
import { toast } from "sonner";

export default function ContextListPage(): ReactNode {
  // Hooks
  const nav = useNavigate();
  const { t, changeLang } = useLang();

  // Internal State
  const [page, setPage] = useState(1);
  const [queryValue, setQueryValue] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [showingItems, setShowingItems] = useState(10);
  const [readyFetched, setReadyFetched] = useState<Array<number>>([]);
  const [order, setOrder] = useState("asc");
  // Queryed Hooks

  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TInvoice>({
    queryKey: ["InvoicesCommonList", queryValue],
    queryCaller: (pageParam: number) => getCreditInvoice(pageParam, queryValue, order),
  });

  // Constants
  const columns: GTableHeader<TInvoice> = [
    { name: t("NCF"), uid: "voucher_id", },
    { name: t("RNC"), uid: "rnc", },
    { name: t("client_name"), uid: "Client", },
    { name: t("billing_type"), uid: "Billing_type", },
    { name: t("total_ammount"), uid: "total_ammount", },
    // { name: t("has_discount"), uid: "total_discount", },
    { name: t("created_by"), uid: "Created_by", },
    { name: t("invoice_date"), uid: "invoice_date", },
    { name: t("create_time"), uid: "create_time", },
    { name: t("payment_type"), uid: "Payment_type", },

  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

  const updateReceivable = (valor: any, currency_type_id: number) => {
    // @ts-ignore
    toast.promise(updateMethodPay({
      payment_type_id: 1,
      currency: Number(currency_type_id)
    }, String(valor)), {
      loading: t("loading"),
      error: (err) => {
        console.log(err);
        return "Hubo un error"
      },
      success: () => {
        voidRefetch()
        return "Factura Actualizada";
      },
    });

  };

  function voidRefetch() {
    refetch();
    setPage(1);
  }


  const handleSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {

    setOrder(e.target.value);
  };


  const handleDownload = () => {
    const date = format(addMinutes(new Date(), offsetHorario), 'dd/MM/yyyy')
    generateInvoiceExcel(flatData, date, `Cuentas-por-cobrar-${date}.xlsx`);
  };


  function rowClickHandler(k: Key) {
    nav(`/Invoicing/${JSON.stringify({ val: k })}`, { unstable_viewTransition: true, preventScrollReset: true });
  }

  function goCreate() {
    nav(`/Invoicing/${JSON.stringify({ val: "new" })}`, {
      unstable_viewTransition: true,
      preventScrollReset: true,
    });
  }

  function handlePageChange(next: number) {
    const isUphill = next > page;
    switch (showingItems) {
      case 10:
        if (next % 5 === 0 && isUphill && hasNextPage && !readyFetched.includes(next)) {
          fetchNextPage();
          setReadyFetched((old) => [...old, next]);
        }
        break;
      case 25:
        if (next % 2 === 0 && isUphill && hasNextPage && !readyFetched.includes(next)) {
          fetchNextPage();
          setReadyFetched((old) => [...old, next]);
        }
        break;
      case 50:
        if (isUphill && hasNextPage && !readyFetched.includes(next)) {
          fetchNextPage();
          setReadyFetched((old) => [...old, next]);
        }
        break;
    }
    setPage((_) => next);
  }

  function onSearchClick() {
    setQueryValue((_) => filterValue);
  }

  // Memo Based Components
  const items = useMemo(() => {
    const base = (page - 1) * showingItems;
    return flatData.slice(base, base + showingItems);
  }, [page, flatData, showingItems]);

  const onSearchChange = useCallback((value?: string) => {
    if (value) setFilterValue(value);
    else setFilterValue("");
  }, []);


  const topContent = useMemo(() => {
    return (
      <section className="flex justify-between gap-3">
        <div className="flex justify-between gap-2">
          <div className="">
            <Input
              isClearable
              color="primary"
              className="pt-1"
              variant="bordered"
              value={filterValue}
              placeholder={t("sbid")}
              labelPlacement="outside"
              onValueChange={onSearchChange}
              onClear={() => setFilterValue("")}
              startContent={<MagnifyingGlass size={20} />}
              onKeyDown={({ key }) => key === "Enter" && setQueryValue((_) => filterValue)}
            />
          </div>
          <Button color="primary" onPress={onSearchClick} className="mt-1" variant="ghost">
            {t("search")}
          </Button>
        </div>
        <div className="hidden md:flex md:gap-2">
          {/* <PopOverFilters t={t} /> */}
          <PopTableFilter isFetching={isFetching}>
            <div className="flex gap-3 items-center">
              <Select
                label="Ordenar por"
                placeholder="Ordenar por"
                className="w-[250px] mb-1"
                variant="bordered"
                startContent={<FunnelSimple />}
                onChange={handleSelectionChange}
              >
                <SelectItem value="date_asc" key={"date_asc"}>Fecha asc</SelectItem>
                <SelectItem value="date_desc" key={"date_desc"}>Fecha desc</SelectItem>
                <SelectItem value="voucher_asc" key={"voucher_asc"}>NCF asc</SelectItem>
                <SelectItem value="voucher_desc" key={"voucher_desc"}>NCF desc</SelectItem>

              </Select>
              <Button variant="ghost" color="primary" className="w-[100px]  text-right" endContent={<ArrowsClockwise />} onPress={voidRefetch}>Buscar</Button>
            </div>

          </PopTableFilter>
          <Button color="default" onPress={() => printTableinvoice({
            head: [[t("NCF"), t("client_name"), t("invoice_date"), t("create_time"), t("total_ammount"),]],
            body: items,

          })}

            variant="ghost">
         PDF
          </Button>
          <Button color="default" onPress={handleDownload}

            variant="ghost">XLSX</Button>
          <Button isIconOnly isLoading={isFetching} onPress={voidRefetch} color="primary" variant="ghost">
            {!isFetching && <ArrowsClockwise size={20} />}
          </Button>
          {/* <Button onPress={goCreate} startContent={<Plus size={20} />} color="primary" variant="ghost">
            {t("n_inv")}
          </Button> */}
        </div>
        <div className="pt-1 md:hidden">
          <IconDropdown
            options={[
              {
                title: t("n_inv"),
                startIcon: <Plus className={DropdownIconClasses} />,
                pressAction: goCreate,
              },
              {
                title: t("refresh"),
                startIcon: <ArrowsClockwise className={DropdownIconClasses} />,
                pressAction: voidRefetch,
              },
            ]}
          />
        </div>
      </section>
    );
  }, [isFetching, filterValue, changeLang]);

  const renderCell = useCallback((item: TInvoice, columnKey: Key) => {
    switch (columnKey) {
      case "Created_by":
        return <p >{item[columnKey]?.first_name + " " + item[columnKey]?.last_name}</p>;

      case "Client":
        return <p >{item[columnKey]?.name}</p>;

      case "Billing_type":
        return <p >{item[columnKey]?.name}</p>;

      case "Payment_type":

        // if (item[columnKey]?.id === 1) {
        //   return <p className="bg-[green] text-[white] rounded text-center p-1">{(item[columnKey]?.name)}</p>;
        // } else {
        //   return <p className="bg-gray-700 text-[white] rounded text-center p-1">{(item[columnKey]?.name)}</p>;
        // }
        return (
          <div>
            <Dropdown>
              <DropdownTrigger>
                <Button variant="light">
                  {
                    item[columnKey]?.id === 1 ? <p className="bg-[green] text-[white] rounded text-center p-1">{item[columnKey]?.name ? t(String(item[columnKey]?.name)) : ""}</p>
                      :
                      <p className="bg-gray-700 text-[white] rounded text-center p-1">{item[columnKey]?.name ? t(String(item[columnKey]?.name)) : ""}</p>
                  }


                </Button>
              </DropdownTrigger>
              <DropdownMenu>

                <DropdownItem onClick={() => rowClickHandler(Number(item?.id))}>{t("Ver Detalle")}</DropdownItem>
                <DropdownItem onClick={(() => updateReceivable(Number(item?.id), item.currency_type_id ? Number(item?.currency_type_id) : 1))} >{t("Colocar como pagada")}</DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        )
      // if (item[columnKey]?.id === 1) {
      //   return <p className="bg-[green] text-[white] rounded text-center p-1">{(item[columnKey]?.name)}</p>;
      // } else {
      //   return <p className="bg-gray-700 text-[white] rounded text-center p-1">{(item[columnKey]?.name)}</p>;
      // }
      case "total_ammount":
        return <p>{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>

      case "invoice_date":
        // @ts-ignore
        return <p > {item[columnKey] ? format(new Date(item[columnKey]), 'dd/MM/yyyy') : ""}</p>;

      case "create_time":
        // @ts-ignore
        return <p > {item[columnKey] ? format(new Date(item[columnKey]), 'dd/MM/yyyy') : ""}</p>;

      default:
        return <p >{item[columnKey as keyof typeof item] as ReactNode}</p>;
    }
  }, []);

  const bottomContent = useMemo(() => {
    const totalPages = showingItems === 50 && flatData.length % 5 === 0 && flatData.length % 2 === 0 ? pages + 1 : pages;
    return flatData?.length > 0 ? (
      <div className="flex items-center justify-between px-2 py-2">
        <span className="inline-flex gap-2 text-default-400">
          <p className="outline-none appearance-none text-default-400">{t("swn")}</p>
          <select
            id="page_select"
            className="pt-1 rounded-lg outline-none appearance-none bg-background text-default-400 text-small"
            onChange={({ target: { value } }) => {
              setShowingItems(parseInt(value));
              setPage(1);
            }}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
          <p className="outline-none appearance-none text-default-400">/ {flatData.length}</p>
        </span>
        {flatData.length > 0 && (
          <Pagination
            isCompact
            showShadow
            radius="md"
            page={page}
            showControls
            color="primary"
            total={totalPages}
            variant="bordered"
            onChange={handlePageChange}
          />
        )}
      </div>
    ) : (
      <p>{t("sw_nf")}</p>
    );
  }, [flatData, pages, page, showingItems, isFetching, changeLang]);

  return (<>
    <p className="text-xl font-medium leading-tight">{t("Cuenta por Cobrar")}</p>
    <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
      <Tab key="DOP" title={t("DOP")} >
        <Table
          isCompact
          topContent={topContent}
          topContentPlacement="outside"
          bottomContent={bottomContent}
          // onRowAction={rowClickHandler}
          bottomContentPlacement="outside"

          aria-label="Invoice's Maintenance Table"
          classNames={{ wrapper: "max-h-[382px]" }}

        >
          <TableHeader columns={columns}>
            {(column) => (
              <TableColumn key={column.uid} className={column.className}>
                {column.name}
              </TableColumn>
            )}
          </TableHeader>
          <TableBody items={items.filter((item) => item?.currency_type_id === 1)} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_inv")}>
            {(item) => (
              <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>
            )}
          </TableBody>
        </Table>
      </Tab>
      <Tab key="USD" title={t("USD")}>
        <Table
          isCompact
          topContent={topContent}
          topContentPlacement="outside"
          bottomContent={bottomContent}
          //  onRowAction={rowClickHandler}
          bottomContentPlacement="outside"
          aria-label="Invoice's Maintenance Table"
          classNames={{ wrapper: "max-h-[382px]" }}

        >
          <TableHeader columns={columns}>
            {(column) => (
              <TableColumn key={column.uid} className={column.className}>
                {column.name}
              </TableColumn>
            )}
          </TableHeader>
          <TableBody items={items.filter((item) => item?.currency_type_id === 2)} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_inv")}>
            {(item) => (
              <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>
            )}
          </TableBody>
        </Table>
      </Tab>
    </Tabs>
  </>

  );
}
