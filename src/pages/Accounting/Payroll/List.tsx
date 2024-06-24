import { type ReactNode, type Key, useState, useMemo, useCallback } from "react";
import { ArrowsClockwise, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { DropdownIconClasses, generatePayrollExcel, offsetHorario, useLang, useTablePagination } from "@/utils";
import { IconDropdown } from "@/components";
import { getAllPayrolls } from "@/api/payrolls";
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
  DateRangePicker,
  RangeValue,
} from "@nextui-org/react";

import type { GTableHeader, TPayrolls } from "@/types";
import { parseDate } from "@internationalized/date";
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
  const [range, setRange] = useState<RangeValue<any>>({
    start: parseDate("2024-04-01"),
    end: parseDate("2025-04-08"),
  });

  // Queryed Hooks
  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TPayrolls>({
    queryKey: ["PayrollCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllPayrolls(pageParam, queryValue, range),
  });

  // Constants
  const columns: GTableHeader<TPayrolls> = [
    { name: t("payroll_id"), uid: "id", className: "" },
    {
      name: t("Employee"),
      uid: "Employee"
    },
    {
      name: t("document"),
      uid: "Document"
    },
    {
      name: t("total_payment"),
      uid: "total_payment_ammount"
    },
    {
      name: t("date_payment"),
      uid: "date"
    }
  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

  function voidRefetch() {
    refetch();
    setPage(1);
  }

  const handleDownload = () => {

    const date = format(addMinutes(new Date(), offsetHorario), 'dd/MM/yyyy')

    generatePayrollExcel(flatData, date, `Nomina-${date}.xlsx`);
  };

  function rowClickHandler(k: Key) {
    nav(`/Accounting/Payroll/${JSON.stringify({ val: k })}`, {
      unstable_viewTransition: true,
      preventScrollReset: true,
    });
  }

  function goCreate() {
    nav(`/Accounting/Payroll/${JSON.stringify({ val: "new" })}`, {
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
    refetch();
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
          <Button isIconOnly isLoading={isFetching} onPress={voidRefetch} color="primary" variant="ghost">
            {!isFetching && <ArrowsClockwise size={20} />}
          </Button>
          <Button color="default" onPress={handleDownload}

            variant="ghost">XLSX</Button>
          {/* <PopTableFilter isFetching={isFetching} /> */}

          <Button onPress={goCreate} startContent={<Plus size={20} />} color="primary" variant="ghost">
            {t("n_prl")}
          </Button>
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

  const renderCell = useCallback((item: TPayrolls, columnKey: Key) => {
    switch (columnKey) {
      case "Employee":
        return <p>{item[columnKey]?.first_name + " " + item[columnKey]?.first_name}</p>;
      case "Document":
        return <p>{item["Employee"]?.document}</p>;
      case "date":
        const fechaConOffset = addMinutes(item.date ? new Date(item?.date) : new Date(), offsetHorario)
        // @ts-ignore
        return <p> {item[columnKey] ? format(fechaConOffset, 'dd/MM/yyyy') : ""}</p>;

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
      <p className="text-xl font-medium leading-tight">{t("payroll")}</p>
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
