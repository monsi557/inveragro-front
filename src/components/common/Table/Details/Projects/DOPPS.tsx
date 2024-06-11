import { type ReactNode, type Key, useMemo, useState, useCallback } from "react";
import { ArrowsClockwise, } from "@phosphor-icons/react";
import { commonPrice, useTablePagination } from "@/utils";
import {
  Card,
  Table,
  Button,
  Spinner,
  CardBody,
  TableRow,
  TableBody,
  TableCell,
  CardHeader,
  Pagination,
  TableColumn,
  TableHeader,

} from "@nextui-org/react";

import type { GTableHeader, ICommonDetailTableProps, TPucharshing } from "@/types";

import { getPurchaseProjectDOP } from "@/api/projects";
import { format } from "date-fns";
//import { IconDropdown } from "@/components";

export default function DetailContextTable(props: ICommonDetailTableProps): ReactNode {
  // Props
  const { t, changeLang, nav, id, isDisabled } = props;

  // Internal State
  const [page, setPage] = useState(1);
  const [showingItems, setShowingItems] = useState(10);
  const [readyFetched, setReadyFetched] = useState<Array<number>>([]);



  // Queryed Hooks
  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TPucharshing>({
    queryKey: ["PurchaseDOPPurchaseList", id],
    queryCaller: (pageParam: number) => getPurchaseProjectDOP(id, pageParam),
  });


  // Constants
  const columns: GTableHeader<TPucharshing> = [
    { uid: "voucher", name: (t("NCF") + "/" + "Doc"), className: "text-center" },
    { uid: "Supplier", name:( t("supplier")+ "/" + "Personal"), className: "text-center" },
    //  {uid:"subTotal", name: t("Subtotal")},
    //  { uid: "create_time", name: t("create_time") },
    { uid: "invoice_date", name: t("date"), className: "text-center" },
    { uid: "total", name: t("Total"), className: "text-center" },
  ];

  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions
  function voidRefetch() {
    refetch();
    setPage(1);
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

  function goSeeDetails(k: Key) {
    if (nav) {
      nav(`/Pucharshing/${JSON.stringify({ val: k })}`, { unstable_viewTransition: true, preventScrollReset: true });
    }
  }

  // Memo Based Components
  const items = useMemo(() => {
    const base = (page - 1) * showingItems;
    return flatData.slice(base, base + showingItems);
  }, [page, flatData, showingItems]);

  const renderCell = useCallback((item: TPucharshing, columnKey: Key) => {
    switch (columnKey) {
      case "Supplier":
        let supplier = ""
        if (item?.Supplier?.name) {
          supplier = item?.Supplier?.name
        }
        if (item?.Employee) {
          supplier = item?.Employee?.first_name + " " + item?.Employee?.last_name
        }
        return <p className="text-center">{supplier} </p>
      case "voucher":
        return <p className="text-center">{item?.voucher ? item?.voucher : item?.Employee?.document} </p>
      case "total":
        return <p  className="text-center">{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>
      case "invoice_date":
        return <p className="text-center"> {item[columnKey] ? format(item[columnKey], 'dd/MM/yyyy') : ""}</p>;
      default:
        return <p className="text-center" >{item[columnKey as keyof typeof item] as ReactNode}</p>;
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
    <Card isBlurred className="" isDisabled={isDisabled}>
      <CardHeader>
        <div className="flex justify-between w-full gap-4">
          <p className="text-xl">{t("expencesp")}</p>
          <Button
            color="default"
            variant="ghost"
            onPress={voidRefetch}
            isLoading={isFetching}
            isDisabled={isDisabled}
          >
            {!isFetching && (
              <>
                {t("refresh")}
                <ArrowsClockwise size={20} />
              </>
            )}
          </Button>
        </div>
      </CardHeader>
      <CardBody>
        <Table
          isCompact
          onRowAction={goSeeDetails}
          // topContent={topContent}
          bottomContent={bottomContent}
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
          <TableBody items={items} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_inv")}>
            {(item) => (
              <TableRow key={item.id}>
                {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardBody>
    </Card>
  );
}
