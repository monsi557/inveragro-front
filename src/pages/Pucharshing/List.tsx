import { type ReactNode, type Key, useState, useMemo, useCallback } from "react";
import { ArrowsClockwise, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { DropdownIconClasses, commonPrice, generatePurcharseExcel, offsetHorario, printTable, useLang, useTablePagination } from "@/utils";
import { getAllPucharshing } from "@/api/pucharshing";
import { useNavigate } from "react-router-dom";
import { IconDropdown } from "@/components";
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
  RangeValue,
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@nextui-org/react";
import { DateRangePicker } from "@nextui-org/date-picker";


import type { GTableHeader, TPucharshing } from "@/types";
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
  const [range, setRange] = useState<RangeValue<any>>({
    start: parseDate("2024-04-01"),
    end: parseDate("2025-04-08"),
  });
  const [printInfo, setPrintInfo] = useState({
    rnc: "",
    name: ""

  });


  // Queryed Hooks
  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TPucharshing>({
    queryKey: ["PucharshingCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllPucharshing(pageParam, queryValue, range),
  });


  // Constants
  const columns: GTableHeader<TPucharshing> = [
    { uid: "voucher", name: t("NCF") },
    { uid: "Supplier", name: t("supplier") },
    //  {uid:"subTotal", name: t("Subtotal")},
    { uid: "create_time", name: t("create_time") },
    { uid: "invoice_date", name: t("purchase_date") },
    { uid: "total", name: t("Total") },
    { name: t("pay_type"), uid: "Payment_type", className: "text-center" },
  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

  const handleClickDerecho = (e: any, valor: number) => {
    e.preventDefault(); // Evitar el comportamiento predeterminado del clic derecho
    // @ts-ignore
    toast.promise(updatePucharse({
      payment_type_id: 1
    }, String(valor)), {
      loading: t("loading"),
      error: (err: any) => {
        console.log(err);
        return "Hubo un error"
      },
      success: (response: any) => {
        nav("/Pucharshing/List", { unstable_viewTransition: true });
        return response ? response?.message : "Compra Actualizada";
      },
    });
    // Aquí puedes hacer lo que necesites con el valor
  };

  function voidRefetch() {
    refetch();
    setPage(1);
  }

  const handleDownload = () => {
    const date = format(addMinutes(new Date(), offsetHorario), 'dd/MM/yyyy')
    generatePurcharseExcel(flatData, date, printInfo, `Compras-${date}.xlsx`);
  };

  function rowClickHandler(k: Key) {
    nav(`/Pucharshing/${JSON.stringify({ val: k })}`, { unstable_viewTransition: true, preventScrollReset: true });
  }

  function goCreate() {
    nav(`/Pucharshing/${JSON.stringify({ val: "new" })}`, {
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
        <div className="flex justify-between gap-2">
          <Input
            isClearable
            color="primary"
            className="pt-1"
            variant="bordered"
            value={filterValue}
            placeholder={t("search")}
            labelPlacement="outside"
            onValueChange={onSearchChange}
            onClear={() => setFilterValue("")}
            startContent={<MagnifyingGlass size={20} />}
            onKeyDown={({ key }) => key === "Enter" && setQueryValue((_) => filterValue)}
          />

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
          <Button color="default" onPress={() => printTable({
            head: [[t("NCF"), t("supplier"), t("create_time"), t("purchase_date"), t("Total")]],
            body: items,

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
              <Input className="mb-2" label={t("supli_name")} onChange={(e) => setPrintInfo({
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
            {t("n_pcr")}
          </Button>
        </div>
        <div className="pt-1 md:hidden">
          <IconDropdown
            options={[
              {
                title: t("n_pcr"),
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

  const renderCell = useCallback((item: TPucharshing, columnKey: Key) => {
    switch (columnKey) {
      case "Supplier":
        return <p>{item[columnKey]?.name}</p>
      case "create_time":
        const createDate = addMinutes(new Date(item[columnKey]), offsetHorario)
        return <p > {item[columnKey] ? format(createDate, 'dd/MM/yyyy') : ""}</p>;


      case "invoice_date":
        const invoiceDate = addMinutes(new Date(item[columnKey]), offsetHorario)
        return <p > {item[columnKey] ? format(invoiceDate, 'dd/MM/yyyy') : ""}</p>;

      case "total":
        return <p>{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>

      case "Payment_type":
        if (item[columnKey]?.id === 1) {
          //@ts-ignore

          return <p onContextMenu={(e) => handleClickDerecho(e, item?.id)} className="cursor-pointer bg-[green] text-[white] rounded text-center p-1">{item[columnKey]?.name ? t(item[columnKey]?.name) : ""}</p>;
        } else {
          //@ts-ignore
          return <p onContextMenu={(e) => handleClickDerecho(e, item?.id)} className="cursor-pointer bg-gray-700 text-[white] rounded text-center p-1">{item[columnKey]?.name ? t(item[columnKey]?.name) : ""}</p>;
        }
      default:
        return <p >{item[columnKey as keyof typeof item] as ReactNode}</p>;
    }
  }, []);

  const bottomContent = useMemo(() => {
    const totalPages =
      showingItems === 50 && flatData.length % 5 === 0 && flatData.length % 2 === 0 ? pages + 1 : pages;
    return flatData.length > 0 ? (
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
      <p className="text-xl font-medium leading-tight">{t("purcharshing")}</p>
      <br />
      <Table
        isCompact
        topContent={topContent}
        topContentPlacement="outside"
        bottomContent={bottomContent}
        onRowAction={rowClickHandler}
        bottomContentPlacement="outside"
        classNames={{ wrapper: "max-h-[382px]" }}
        aria-label="Purchashing's Maintenance Table"
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.uid} className={column.className}>
              {column.name}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody items={items} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_pcr")}>
          {(item) => (
            <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>
          )}
        </TableBody>
      </Table>
    </>

  );
}
