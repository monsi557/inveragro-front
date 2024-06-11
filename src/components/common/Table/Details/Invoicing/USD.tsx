import { type ReactNode, type Key, useMemo, useState, useCallback } from "react";
import { commonPrice, useTablePagination } from "@/utils";
import {

  Table,

  Spinner,

  TableRow,
  TableBody,
  TableCell,
  
  Pagination,
  TableColumn,
  TableHeader,
} from "@nextui-org/react";

import type { GTableHeader, ICommonDetailTableProps, TInvoice } from "@/types";
import { getAllInvoiceUS } from "@/api/invoicing";
import { format } from "date-fns";

export default function DetailContextTable(props: ICommonDetailTableProps): ReactNode {
  // Props
  const { t, changeLang, nav,} = props;

  // Internal State
  const [page, setPage] = useState(1);
  const [showingItems, setShowingItems] = useState(10);
  const [readyFetched, setReadyFetched] = useState<Array<number>>([]);
  const [queryValue,] = useState("");

  // Queryed Hooks
  const { flatData, hasNextPage, fetchNextPage, isFetching } = useTablePagination<TInvoice>({
    queryKey: ["InvoicesCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllInvoiceUS(pageParam, queryValue),
  });

  // Constants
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

  const pages: number = Math.ceil(flatData.length / showingItems);

  // function voidRefetch() {
  //   refetch();
  //   setPage(1);
  // }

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
      nav(`/Invoicing/${JSON.stringify({ val: k, isUS: true })}`, { unstable_viewTransition: true, preventScrollReset: true });
    }
  }

  // Memo Based Components
  const items = useMemo(() => {
    const base = (page - 1) * showingItems;
    return flatData.slice(base, base + showingItems);
  }, [page, flatData, showingItems]);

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
        // @ts-ignore
        return <p> {item[columnKey] ? format(new Date(item[columnKey]), 'dd/MM/yyyy') : ""}</p>;

      case "create_time":
        // @ts-ignore
        return <p > {item[columnKey] ? format(new Date(item[columnKey]), 'dd/MM/yyyy') : ""}</p>;

      case "total_ammount":
        return <p>{item[columnKey] ? commonPrice(Number(item[columnKey])) : 0}</p>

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
    // <Card isBlurred className="" isDisabled={isDisabled}>
    //   <CardHeader>
    //     <div className="flex justify-between w-full gap-4">
    //       <p className="text-xl">{t("service_DOP_invoices")}</p>
    //       <Button
    //         color="default"
    //         variant="ghost"
    //         onPress={voidRefetch}
    //         isLoading={isFetching}
    //         isDisabled={isDisabled}
    //       >
    //         {!isFetching && (
    //           <>
    //             {t("refresh")}
    //             <ArrowsClockwise size={20} />
    //           </>
    //         )}
    //       </Button>
    //     </div>
    //   </CardHeader>
    //   <CardBody>
        <Table
          isCompact
          onRowAction={goSeeDetails}
         // topContent={props.topContent}
          topContentPlacement="outside"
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
    //   </CardBody>
    // </Card>
  );
}
