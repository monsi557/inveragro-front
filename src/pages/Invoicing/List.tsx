import { type ReactNode, type Key, useState, useMemo, useCallback } from "react";
import { ArrowsClockwise, Check, MagnifyingGlass, Plus, TrashSimple } from "@phosphor-icons/react";
import { DropdownIconClasses, commonPrice, generateInvoiceExcel, offsetHorario, printTableinvoice, useLang, useTablePagination } from "@/utils";
import { getAllInvoice } from "@/api/invoicing";
import { useNavigate } from "react-router-dom";
import { IconDropdown, DetailsUSDInvoicingTable } from "@/components";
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
  RangeValue,
  DateRangePicker,
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@nextui-org/react";

import type { GTableHeader, TInvoice } from "@/types";
import { addMinutes, format } from "date-fns";
import { parseDate } from "@internationalized/date";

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
  const [seeNulls, setSeeNulls] = useState(false);
  const [range, setRange] = useState<RangeValue<any>>({
    start: parseDate("2024-04-01"),
    end: parseDate("2025-04-08"),
  });
  const [printInfo, setPrintInfo] = useState({
    rnc: "",
    name: ""

  });


  // Queryed Hooks

  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TInvoice>({
    queryKey: ["InvoicesCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllInvoice(pageParam, queryValue, range),
  });

  // Constants
  const columns: GTableHeader<TInvoice> = [
    // { name: t("Id"), uid: "id", },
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
  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

  function voidRefetch() {
    refetch();
    setPage(1);
  }

  const handleDownload = () => {

    const date = format(addMinutes(new Date(), offsetHorario), 'dd/MM/yyyy')

    generateInvoiceExcel(flatData, date, printInfo, `Facturas-${date}.xlsx`);
  };

  function rowClickHandler(k: Key) {
    nav(`/Invoicing/${JSON.stringify({ val: k })}`, { preventScrollReset: true });
  }

  function goCreate() {
    nav(`/Invoicing/${JSON.stringify({ val: "new" })}`, {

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
    refetch()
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
        <div className="flex justify-between gap-2 flex-wrap md:flex-nowrap">
          <div className="">
            <Input
              isClearable
              color="primary"
              className="pt-1"
              variant="bordered"
              value={filterValue}
              placeholder={t("sbname")}
              labelPlacement="outside"
              onValueChange={onSearchChange}
              onClear={() => setFilterValue("")}
              startContent={<MagnifyingGlass size={20} />}
              onKeyDown={({ key }) => key === "Enter" && setQueryValue((_) => filterValue)}
            />
          </div>
          <DateRangePicker
            className="pt-1"
            labelPlacement="outside"
            variant="bordered"
            value={range}
            onChange={setRange}
          />
          <Button color="primary" onPress={onSearchClick} className="mt-1" variant="ghost">
            {t("search")}
          </Button>
        </div>
        <div className="hidden md:flex md:gap-2">
          {/* <PopOverFilters t={t} /> */}
          <Button color="default" onPress={() => printTableinvoice({
            head: [[t("NCF"), t("client_name"), t("invoice_date"), t("subtotal"), "ITB 10%", t("ITBIS"), t("total_ammount"),]],
            body: flatData,

          })}

            variant="ghost">


            PDF
          </Button>
          <Popover placement="bottom" showArrow offset={10}>
            <PopoverTrigger>
              <Button color="default" variant="ghost">XLSX</Button>
            </PopoverTrigger>
            <PopoverContent className="w-full ">
              <p className="my-3">{t("print_info")}</p>
              <Input className="mb-2" label={t("client_name")} onChange={(e) => setPrintInfo({
                ...printInfo,
                name: e.target.value
              })} />
              <Input className="mb-2" label="RNC" onChange={(e) => setPrintInfo({
                ...printInfo,
                rnc: e.target.value
              })} />
              <Button color="default" className="w-full" onPress={handleDownload}

                variant="ghost">Imprimir</Button>
            </PopoverContent>
          </Popover>

          <Button isIconOnly isLoading={isFetching} onPress={voidRefetch} color="primary" variant="ghost">
            {!isFetching && <ArrowsClockwise size={20} />}
          </Button>
          <Button onPress={goCreate} startContent={<Plus size={20} />} color="primary" variant="ghost">
            {t("n_inv")}
          </Button>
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
        if (item[columnKey]?.id === 1) {
          //@ts-ignore

          return <p className="bg-[green] text-[white] rounded text-center p-1">{item[columnKey]?.name ? t(item[columnKey]?.name) : ""}</p>;
        } else {
          //@ts-ignore
          return <p className="bg-gray-700 text-[white] rounded text-center p-1">{item[columnKey]?.name ? t(item[columnKey]?.name) : ""}</p>;
        }

      case "invoice_date":


        const invoiceDate = addMinutes(new Date(item[columnKey]), offsetHorario)
        // @ts-ignore
        return <p> {item[columnKey] ? format(invoiceDate, 'dd/MM/yyyy') : ""}</p>;

      case "create_time":

        const fechaConOffset = addMinutes(item.create_time ? new Date(item?.create_time) : new Date(), offsetHorario)
        // @ts-ignore
        return <p> {item[columnKey] ? format(fechaConOffset, 'dd/MM/yyyy') : ""}</p>;
      case "total_ammount":
        return <p>{item[columnKey] ? commonPrice(Number(item[columnKey])) : 0}</p>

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
  return (
    <>
      <p className="text-3xl font-medium leading-tight">{t("invoicing")} <Button isIconOnly color={seeNulls ? "success":"warning"} variant="flat" onPress={() => setSeeNulls(!seeNulls)}>{!seeNulls ?<TrashSimple />  : <Check />}</Button></p>
      <br />
      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="DOP" title={t("DOP")}>
          <Table
            isCompact
            topContent={topContent}
            topContentPlacement="outside"
            bottomContent={bottomContent}
            onRowAction={rowClickHandler}
            bottomContentPlacement="outside"
            aria-label="Invoice's Maintenance Table"
            classNames={{ wrapper: "max-h-[382px]" }}
          // selectionMode="multiple"
          // onSelectionChange={(e)=>{
          //   console.log(e)
          // }}
          >
            <TableHeader columns={columns}>
              {(column) => (
                <TableColumn key={column.uid} className={column.className}>
                  {column.name}
                </TableColumn>
              )}
            </TableHeader>
            <TableBody items={!seeNulls ? items.filter((item) => item?.currency_type_id === 1 && item?.delete === false) : items.filter((item) => item?.currency_type_id === 1 && item?.delete === true)} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_inv")}>
              {(item) => (
                <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>
              )}
            </TableBody>
          </Table>
        </Tab>
        <Tab key="USD" title={t("USD")}>
          <DetailsUSDInvoicingTable
            t={t}
            nav={nav}
            changeLang={changeLang}
            isDisabled={false}
            topContent={topContent}
          />
          {/* <Table
          isCompact
          topContent={topContent}
          topContentPlacement="outside"
          bottomContent={bottomContent}
          onRowAction={rowClickHandler}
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
        </Table> */}
        </Tab>
      </Tabs>
    </>


  );
}
