import { type ReactNode, type Key, useCallback, useMemo, useState } from "react";
import { ArrowsClockwise, MagnifyingGlass } from "@phosphor-icons/react";
import { getAllSearchableEmployees } from "@/api/employee";
import { useTablePagination } from "@/utils";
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
} from "@nextui-org/react";

import type { GTableHeader, ITClientTableProps, TEmployee } from "@/types";

export default function EmployeeSearchTable({ t, changeLang, clickHandle }: ITClientTableProps): ReactNode {
  // State
  const [page, setPage] = useState(1);
  const [queryValue, setQueryValue] = useState("");
  const [filterValue, setFilterValue] = useState("");
  const [showingItems, setShowingItems] = useState(10);
  const [readyFetched, setReadyFetched] = useState<Array<number>>([]);

  // Hooks
  const { flatData, isFetching, hasNextPage, fetchNextPage, refetch } = useTablePagination<TEmployee>({
    queryKey: ["EmployeeSearchTableQuery", queryValue],
    queryCaller: (pageParam: number) => getAllSearchableEmployees(pageParam, "name", queryValue),
  });

  // Constants
  const columns: GTableHeader<TEmployee> = [
    { name: t("name"), uid: "Full_name", className: "text-center" },
    { name: t("document_id"), uid: "document", className: "text-center" },
    { name: t("employee_type"), uid: "Type", className: "text-center" },
  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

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

  function handleCustomVR() {
    refetch();
    setPage(1);
  }

  function rowActionClick(k: Key) {
    const selected = items.find((x) => x.id === parseInt(k + ""));
    clickHandle && clickHandle(selected);
    return k;
  }

  // Memo
  const items = useMemo(() => {
    const base = (page - 1) * showingItems;
    return flatData.slice(base, base + showingItems);
  }, [page, flatData, showingItems]);

  const onSearchChange = useCallback((value?: string) => {
    if (value) setFilterValue(value);
    else setFilterValue("");
  }, []);

  const renderCell = useCallback(function (item: TEmployee, columnKey: Key) {
    switch (columnKey) {
      case "Type":
        return <p className="text-center">{item.Type?.name}</p>;
      case "Full_name":
        return <p className="text-center">{item.first_name + " " + item.last_name}</p>;
      default:
        return <p className="text-center">{item[columnKey as keyof typeof item] as ReactNode}</p>;
    }
  }, []);

  const topContent = useMemo(() => {
    return (
      <section className="flex justify-between gap-3 mt-1">
        <div className="flex justify-between gap-2">
          <Input
            isClearable
            className="pt-1"
            value={filterValue}
            placeholder={t("sbn")}
            labelPlacement="outside"
            onValueChange={onSearchChange}
            onClear={() => setFilterValue("")}
            startContent={<MagnifyingGlass size={20} />}
            onKeyDown={({ key }) => key === "Enter" && setQueryValue((_) => filterValue)}
          />
          <Button color="primary" onPress={() => setQueryValue((_) => filterValue)} className="mt-1">
            {t("search")}
          </Button>
        </div>
        <div className="flex md:gap-2">
          <Button isIconOnly isLoading={isFetching} onPress={handleCustomVR} color="primary">
            {!isFetching && <ArrowsClockwise size={20} />}
          </Button>
        </div>
      </section>
    );
  }, [isFetching, filterValue, changeLang]);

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
    <div className="mx-6 my-2">
      <Table
        isCompact
        selectionMode="single"
        topContent={topContent}
        onRowAction={rowActionClick}
        bottomContent={bottomContent}
        topContentPlacement="outside"
        bottomContentPlacement="outside"
        aria-label="Searchable User's Table"
        classNames={{ wrapper: "max-h-[382px]" }}
      >
        <TableHeader columns={columns}>
          {(column) => (
            <TableColumn key={column.uid} className={column.className}>
              {column.name}
            </TableColumn>
          )}
        </TableHeader>
        <TableBody items={items} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_emp")}>
          {(item) => (
            <TableRow key={item.id}>
              {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
}
