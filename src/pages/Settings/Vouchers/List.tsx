import { getClientOptionsSelector } from "@/api/selector";
import { createBashVoucher, getAllBashVoucher } from "@/api/vouchers";
import { IconDropdown } from "@/components";
import { TBash } from "@/types";
import { DropdownIconClasses, useLang, useTablePagination } from "@/utils";
import { DateValue, parseDate } from "@internationalized/date";
import { Card, CardBody, CardHeader, Input, Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Pagination, Button, Select, SelectItem, DatePicker } from "@nextui-org/react";
import { ArrowsClockwise } from "@phosphor-icons/react";
import { useQuery } from "@tanstack/react-query";
import { Key, useCallback, useMemo, useState, type ReactNode } from "react";

import { toast } from "sonner";



export default function ContextListPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();

  // Internal State
  const [page, setPage] = useState(1);
  const [showingItems, setShowingItems] = useState(10);
  const [queryValue] = useState("");
  const [readyFetched, setReadyFetched] = useState<Array<number>>([]);
  const [start, setStart] = useState('')

  const [end, setEnd] = useState('')
  const [voucherType, setVoucherType] = useState('')
  const [date, setDate] = useState<DateValue>(parseDate("2024-04-04"));



  // Queryed Hooks

  const { flatData, hasNextPage, fetchNextPage, isFetching, refetch } = useTablePagination<TBash>({
    queryKey: ["ProjectsCommonList", queryValue],
    queryCaller: (pageParam: number) => getAllBashVoucher(pageParam, queryValue),
  });

  const { data: clientOptions, isLoading: clientOptionsLoading } = useQuery({
    queryKey: ["select-client-options"],
    queryFn: getClientOptionsSelector,
  });

  // Constants
  const pages: number = Math.ceil(flatData.length / showingItems);

  // Functions
  console.log(date ? date.toDate("America/Santo_Domingo") : "---")

  const createBashVouchers = async () => {
    if (Number(start) >= Number(end)) {
      toast.error("El parametro final debe ser mayor que inicio")

    } else if (date === undefined) {
      toast.error("Seleccion una fecha de expiracion")
    }
    else {

      const data = {
        expiration_date: date.toDate("America/Santo_Domingo"),
        start: Number(start),
        end: Number(end),
        voucher_type_id: Number(voucherType)

      }
      toast.promise(createBashVoucher(data), {
        loading: t("loading"),
        error: () => {
          return t("error al crear los comprobantes");
        },
        success: () => {
          voidRefetch()
          return t("comprobantes creados correctamente")
        },
      })

    }

  }



  // Memo Based Components

  const items = useMemo(() => {
    const base = (page - 1) * showingItems;
    return flatData.slice(base, base + showingItems);
  }, [page, flatData, showingItems]);

  const columns = [
    {
      key: "id",
      label: "Bash",
    },
    {
      key: "start",
      label: "Inicio",
    },
    {
      key: "end",
      label: "Final",

    },
    {
      key: "Voucher_Type",
      label: "Tipo"
    },
    {
      key: "expiration_date",
      label: "Fecha de expiración"
    }
  ];



  const renderCell = useCallback((item: TBash, columnKey: Key) => {
    switch (columnKey) {
      case "Voucher_Type":
        return <p>{item?.Voucher_Type?.name}</p>
      case "expiration_date":
        return <p> {item[columnKey] ? item[columnKey]?.slice(0, 10) : ""}</p>
      default:
        return <p>{item[columnKey as keyof typeof item] as ReactNode}</p>;
    }
  }, []);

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
  function voidRefetch() {
    refetch();
    setPage(1);

  }
  const topContent = useMemo(() => {
    return (
      <section className="flex justify-between gap-3">

        <div className="flex justify-between gap-2">
          <CardHeader>

            <p className="mb-2 text-xl">{t("vouchers")}</p>


          </CardHeader>
          {/* <Input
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
            </Button> */}
        </div>
        <div className="hidden md:flex md:gap-2">
          {/* <PopOverFilters t={t} /> */}
          <Button isIconOnly isLoading={isFetching} onPress={voidRefetch} color="primary" variant="ghost">
            {!isFetching && <ArrowsClockwise size={20} />}
          </Button>
        </div>
        <div className="pt-1 md:hidden">
          <IconDropdown
            options={[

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
  }, [isFetching, changeLang]);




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
          <p className="outline-none appearance-none text-default-400">/{flatData.length}</p>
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
      <Card className="mb-5">

        <CardBody>
          <div className="flex flex-col gap-3">
            <Table
              aria-label="Selection behavior table example with dynamic content"
              selectionMode="multiple"
              selectionBehavior={"replace"}
              isCompact

              topContentPlacement="outside"
              bottomContent={bottomContent}
              // onRowAction={rowClickHandler}
              bottomContentPlacement="outside"
              // aria-label="Projects's Maintenance Table"
              classNames={{ wrapper: "max-h-[382px]" }}
              topContent={topContent}
            >
              <TableHeader columns={columns}>
                {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
              </TableHeader>
              <TableBody items={items}>
                {(item) => (
                  <TableRow key={item?.id}>{(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}</TableRow>

                )}
              </TableBody>
            </Table>
            {/* <RadioGroup 
        label="Selection Behavior"
        orientation="horizontal"
        value={selectionBehavior}
        onValueChange={setSelectionBehavior}
      >
        <Radio value="toggle">Toggle</Radio>
        <Radio value="replace">Replace</Radio>
      </RadioGroup> */}
          </div>
        </CardBody>
      </Card>

      <Card className="md:col-span-2 md:col-end-2 md:w-[40%] xs:w-full">
        <CardHeader>
          <section>

            <p className="mb-2 text-xl">{t("create voucher group")}</p>
            <p>{t("voucher_create_description")}</p>
          </section>

        </CardHeader>
        <CardBody>


          <Select

            label={t("select_type")}
            disallowEmptySelection
            items={clientOptions ?? []}
            isLoading={clientOptionsLoading}

            // selectedKeys={isLoading || selectedValue === "" ? [] : [selectedValue + ""]}
            onChange={({ target: { value } }) => {
              setVoucherType(value)
            }}

          // {...register("status_type_id", {
          //   onChange: ({ target: { value } }) => {
          //     setSelectedValue(value);
          //     return value;
          //   },
          // })}
          >
            {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
          </Select>
          <br />
          <Input placeholder="Inicio" type="number" onChange={(e) => {
            setStart(e.target.value)
          }} />
          <br />
          <Input placeholder="Final" type="number" onChange={(e) => {
            let value = e.target.value
            setEnd(value)
          }} />
          <br />
          {/* <Input placeholder="Fecha de Vencimiento" type="number" onChange={(e) => {
            setDate(e.target.value)
          }} /> */}
          <DatePicker
            label="Fecha de Vencimiento" value={date} onChange={setDate} />
          <br />
          <Button color="primary" onPress={createBashVouchers}>
            {t("create")} {t("vouchers")}
          </Button>
        </CardBody>
      </Card>

    </>
  );
}
