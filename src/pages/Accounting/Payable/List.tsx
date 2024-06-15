import { type ReactNode, type Key, useState, useMemo, useCallback } from "react";
import { ArrowsClockwise, MagnifyingGlass, Plus, FunnelSimple } from "@phosphor-icons/react";
import { DropdownIconClasses, commonPrice, generatePurcharseExcel, offsetHorario, printTable, useLang, useTablePagination } from "@/utils";
import { IconDropdown, PopTableFilter, } from "@/components";
import { useNavigate } from "react-router-dom";
import {
  Input,
  Table,
  Button,
  Spinner,
  TableRow,
  TableCell,
  TableBody,
  Pagination,
  TableColumn,
  TableHeader,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Select,
  SelectItem,
} from "@nextui-org/react";

import type { GTableHeader, TPucharshing } from "@/types";
import { getAllCreditPucharshing, updatePucharse } from "@/api/pucharshing";
import { toast } from "sonner";
import { addMinutes, format } from "date-fns";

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
  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TPucharshing>({
    queryKey: ["PayrollCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllCreditPucharshing(pageParam, queryValue, order),
  });

  // Constants
  const columns: GTableHeader<TPucharshing> = [
    { uid: "voucher", name: t("NCF") },
    { uid: "Supplier", name: t("supplier") },
    //  {uid:"subTotal", name: t("Subtotal")},
    { uid: "create_time", name: t("create_time") },
    { uid: "invoice_date", name: t("purchase_date") },
    { uid: "total", name: t("Total") },
    { name: t("pay_type"), uid: "Payment_type", },


  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

  const handleSelectionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {

    setOrder(e.target.value);
  };


  const updatePayable = (valor: any) => {
    // @ts-ignore
    toast.promise(updatePucharse({
      payment_type_id: 1
    }, String(valor)), {
      loading: t("loading"),
      error: (err) => {
        console.log(err);
        return "Hubo un error"
      },
      success: (response) => {
        voidRefetch()
        return response ? response?.message : "Compra Actualizada";
      },
    });

  };



  function voidRefetch() {
    refetch();
    setPage(1);
  }

  const handleDownload = () => {
    const date = format(addMinutes(new Date(), offsetHorario), 'dd/MM/yyyy')
    generatePurcharseExcel(flatData, date, `Cuentas-por-Pagar-${date}.xlsx`);
  };

  function rowClickHandler(k: Key) {

    nav(`/Pucharshing/${JSON.stringify({ val: k })}`, {
      unstable_viewTransition: true,
      preventScrollReset: true,
    });
  }

  function goCreate() {
    nav(`/Accounting/Pucharshing/${JSON.stringify({ val: "new" })}`, {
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

          <Button color="primary" onPress={onSearchClick} className="mt-1" variant="ghost">
            {t("search")}
          </Button>
        </div>
        <div className="hidden md:flex md:gap-2">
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

    
          <Button color="default" onPress={() => printTable({
            head: [[t("NCF"), t("supplier"), t("create_time"), t("purchase_date"), t("Total")]],
            body: items,

          })}

            variant="ghost">
            PDF
          </Button>
          <Button color="default" onPress={handleDownload}

            variant="ghost">XLSX</Button>
          {/* <PopTableFilter isFetching={isFetching} />
          <Button isIconOnly isLoading={isFetching} onPress={voidRefetch} color="primary" variant="ghost">
            {!isFetching && <ArrowsClockwise size={20} />}
          </Button>
          <Button onPress={goCreate} startContent={<Plus size={20} />} color="primary" variant="ghost">
            {t("n_prl")}
          </Button> */}
        </div>
        <div className="pt-1 md:hidden">
          <IconDropdown
            options={[
              {
                title: t("n_prl"),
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

      case "rnc":

        return <p>{item.Supplier?.document}</p>
      case "create_time":
        const createDate = addMinutes(new Date(item[columnKey]), 240)
        return <p > {item[columnKey] ? format(createDate, 'dd/MM/yyyy') : ""}</p>;


      case "invoice_date":
        const invoiceDate = addMinutes(new Date(item[columnKey]), 240)
        return <p > {item[columnKey] ? format(invoiceDate, 'dd/MM/yyyy') : ""}</p>;
      case "total":
        return <p>{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>
      case "Payment_type":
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
                <DropdownItem onClick={(() => updatePayable(Number(item?.id)))} >{t("Colocar como pagada")}</DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        )
      default:
        return <p >{item[columnKey as keyof typeof item] as ReactNode}</p>;
    }
  }, []);

  const bottomContent = useMemo(() => {
    const totalPages =
      showingItems === 50 && flatData.length % 5 === 0 && flatData.length % 2 === 0 ? pages + 1 : pages;
    return flatData.length > 0 ? (
      <div className="flex items-center justify-between px-2 py-2">
        <span className="inline-flex gap-2 text-sm">
          <p className="pt-1 outline-none appearance-none">{t("swn")}</p>
          <select
            id="page_select"
            className="pt-1 rounded-lg outline-none appearance-none bg-background text-small"
            onChange={({ target: { value } }) => {
              setShowingItems(parseInt(value));
              setPage(1);
            }}
          >
            <option value="10">10</option>
            <option value="25">25</option>
            <option value="50">50</option>
          </select>
          <p className="pt-1 outline-none appearance-none">/ {flatData.length}</p>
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
      <p className="text-sm">{t("sw_nf")}</p>
    );
  }, [flatData, pages, page, showingItems, isFetching, changeLang]);

  return (
    <>
      <p className="text-xl font-medium leading-tight">{t("Cuenta por Pagar")}</p>
      <br />
      <Table
        isCompact
        topContent={topContent}
        topContentPlacement="outside"
        bottomContent={bottomContent}
        onRowAction={rowClickHandler}
        bottomContentPlacement="outside"
        aria-label="Payroll's Maintenance Table"
        classNames={{ wrapper: "max-h-[382px]" }}

      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.uid} className={column.className}>
              {column.name}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody items={items} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_prl")}>
          {(item) => (
            <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>
          )}
        </TableBody>
      </Table>
    </>

  );
}
