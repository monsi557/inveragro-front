import { type Key, type ReactNode, useCallback, useMemo, useState } from "react";
import { ArrowsClockwise, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { DropdownIconClasses, commonDate, commonPrice, useLang, useTablePagination } from "@/utils";
import { getAllEmployee } from "@/api/employee";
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
} from "@nextui-org/react";

import type { GTableHeader, TEmployee } from "@/types";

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

  // Queryed Hooks

  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TEmployee>({
    queryKey: ["EmployeeCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllEmployee(pageParam, queryValue),
  });

  // Constants

  const columns: GTableHeader<TEmployee> = [
    { uid: "Full_name", name: t("full_name"), className: "text-center" },
    { uid: "Type", name: t("employee_type"), className: "text-center" },
    { uid: "Nacionality", name: t("nacionality"), className: "text-center" },
    { uid: "Salary_type", name: t("payment_type"), className: "text-center" },
    { uid: "salary", name: t("hourly_price"), className: "text-center" },
    { uid: "contract_date", name: t("contract_date"), className: "text-center" },
  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

  function voidRefetch() {
    refetch();
    setPage(1);
  }

  function rowClickHandler(k: Key) {
    nav(`/Settings/Employee/${JSON.stringify({ val: k })}`, {
      unstable_viewTransition: true,
      preventScrollReset: true,
    });
  }

  function goCreate() {
    nav(`/Settings/Employee/${JSON.stringify({ val: "new" })}`, {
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
            placeholder={t("search")}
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
          {/* <PopOverFilters t={t} /> */}
          <Button isIconOnly isLoading={isFetching} onPress={voidRefetch} color="primary" variant="ghost">
            {!isFetching && <ArrowsClockwise size={20} />}
          </Button>
          <Button onPress={goCreate} startContent={<Plus size={20} />} color="primary" variant="ghost">
            {t("n_emp")}
          </Button>
        </div>
        <div className="pt-1 md:hidden">
          <IconDropdown
            options={[
              {
                title: t("n_emp"),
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

  const renderCell = useCallback((item: TEmployee, columnKey: Key) => {
    switch (columnKey) {
      case "Full_name":
        return <p className="text-center">{item.first_name + " " + item.last_name}</p>;
      case "contract_date":
        return <p className="text-center">{commonDate(item.contract_date)}</p>;
      case "Nacionality":
        return <p className="text-center">{item.Nacionality?.name}</p>;
      case "Type":
        return <p className="text-center">{item.Type?.name}</p>;
      case "salary":
        return <p className="text-center">{commonPrice(item.salary)}</p>;
      case "Salary_type":
        return <p className="text-center">{t(item.Salary_type?.name.toLowerCase() ?? "")}</p>;
      default:
        return <p className="text-center">{item[columnKey as keyof typeof item] as ReactNode}</p>;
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
    <Table
      isCompact
      selectionMode="single"
      topContent={topContent}
      topContentPlacement="outside"
      bottomContent={bottomContent}
      onRowAction={rowClickHandler}
      bottomContentPlacement="outside"
      aria-label="Employee's Maintenance Table"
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
          <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>
        )}
      </TableBody>
    </Table>
  );
}
