import { type ReactNode, type Key, useState, useMemo, useCallback } from "react";
import { ArrowsClockwise, MagnifyingGlass, Plus } from "@phosphor-icons/react";
import { DropdownIconClasses, useLang, useTablePagination } from "@/utils";
import { getAllSuppliers } from "@/api/suppliers";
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

import type { GTableHeader, TSuppliers } from "@/types";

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
  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TSuppliers>({
    queryKey: ["SuppliersCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllSuppliers(pageParam, queryValue),
  });

  // Constants
  const columns: GTableHeader<TSuppliers> = [
    { name: t("name"), uid: "name", className: "text-center" },
    { name: t("document_id"), uid: "document", className: "text-center" },
    { name: t("doc_type"), uid: "Document_Type", className: "text-center" },
    { name: t("email"), uid: "email", className: "text-center" },
    { name: t("contact_name"), uid: "contact_name", className: "text-center" },
    { name: t("supl_phone"), uid: "phone_number", className: "text-center" },
    { name: t("status"), uid: "Status", className: "text-center" },
  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions

  function voidRefetch() {
    refetch();
    setPage(1);
  }

  function rowClickHandler(k: Key) {
    nav(`/Suppliers/${JSON.stringify({ val: k })}`, { unstable_viewTransition: true, preventScrollReset: true });
  }

  function goCreate() {
    nav(`/Suppliers/${JSON.stringify({ val: "new" })}`, {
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
            placeholder={t("sbid")}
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
            {t("n_sup")}
          </Button>
        </div>
        <div className="pt-1 md:hidden">
          <IconDropdown
            options={[
              {
                title: t("n_sup"),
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

  const renderCell = useCallback((item: TSuppliers, columnKey: Key) => {
    const commonItem = item[columnKey as keyof typeof item];
    switch (columnKey) {
      case "Document_Type":
        return <p className="text-center">{t(item.Document_Type?.name ?? "")}</p>;
      case "Status":
        return <p className="text-center">{t(item.Status?.name ?? "")}</p>;
      default:
        return <p className="text-center">{(commonItem ? commonItem : "N/A") as ReactNode}</p>;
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
    <Table
      isCompact
      selectionMode="single"
      topContent={topContent}
      topContentPlacement="outside"
      bottomContent={bottomContent}
      onRowAction={rowClickHandler}
      bottomContentPlacement="outside"
      aria-label="Supplier's Maintenance Table"
      classNames={{ wrapper: "max-h-[382px]" }}
    >
      <TableHeader columns={columns}>
        {(column) => (
          <TableColumn key={column.uid} className={column.className}>
            {column.name}
          </TableColumn>
        )}
      </TableHeader>
      <TableBody items={items} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_sup")}>
        {(item) => (
          <TableRow key={item.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>
        )}
      </TableBody>
    </Table>
  );
}
