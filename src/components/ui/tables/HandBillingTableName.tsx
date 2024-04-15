import { Button, Input, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { type MouseEventHandler, type ReactNode, type Key, useCallback, useMemo } from "react";
import { Plus, XCircle } from "@phosphor-icons/react";
import { commonPrice } from "@/utils";


import type { GTableHeader, IBillingTableProps, TPricingsTableItem } from "@/types";
//import { getServicesandProduct } from "@/api/invoicing";

export default function HandBillingTableName(props: IBillingTableProps): ReactNode {
  const { t, content, updateItemQty, handleDelete, handleAdd } = props;

  const columns: GTableHeader<TPricingsTableItem> = [
    { name: t("delete"), uid: "Actions", className: "text-left" },
    { name: t("quantity"), uid: "quantity" },
    { name: t("name"), uid: "name", className: "w-min-{200px}" },
    { name: t("desc"), uid: "description", className: "w-full" },
    { name: t("price"), uid: "singlePrice", className: "text-end" },
    { name: t("import"), uid: "total", className: "text-end" },
  ];

  // const [items, setItems] = useState([])

  // useEffect(() => {
  //   getServicesandProduct().then((res: any): any => {
  //     setItems(res)
  //     // console.log(res)
  //   })
  // }, [])
  const renderCell = useCallback(
    function (item: TPricingsTableItem, columnKey: Key, id?: string | number) {
      switch (columnKey) {
        case "quantity":
          return (
            <div className="text-center w-28">
              <Input
                min={1}
                size="sm"
                type="number"
                className="w-full"
                variant="bordered"
                value={item.quantity + ""}
                onChange={({ target: { value } }) => {
                  updateItemQty(value, id, "quantity")
                }}
              />
            </div>
          );
        case "name":
          return (
            <div className="text-center w-56">
              <Input
                min={1}
                size="sm"
                type="text"
                className="w-full"
                variant="bordered"
                value={item.name + ""}
                onChange={({ target: { value } }) => {
                  updateItemQty(value, id, "name")
                }}
              />

            </div>
          );
        case "description":
          return (

            <Input

              min={1}
              size="sm"
              className="w-full"
              variant="bordered"
              value={item.description + ""}
              onChange={({ target: { value } }) => updateItemQty(value, id, "description")}
            />
          );
        case "singlePrice":
          return (
            <div className="flex content-end justify-end w-full">
              <Input
                type="number"
                size="sm"
                className="w-24"
                startContent="$"
                variant="bordered"
                value={item.singlePrice + ""}
                onChange={({ target: { value } }) => updateItemQty(parseFloat(value), id, "singlePrice")}
              />
            </div>
          );
        case "total":
          return (
            <p className="text-end">
              {commonPrice(parseFloat(item.quantity.toString() ?? "1") * (parseFloat(item.singlePrice.toString()) ?? 1))}
            </p>
          );
        case "Actions":
          return (
            <div className="text-left" dir="rtl">
              <Button
                dir="rtl"
                isIconOnly
                type="button"
                color="danger"
                variant="light"
                children={<XCircle size={25} />}
                onPress={() => handleDelete && handleDelete(item)}
              />
            </div>
          );
        default:
          return <p className="text-white">{item[columnKey as keyof typeof item] as ReactNode}</p>;
      }
    },
    [content, updateItemQty]
  );

  const topContent = useMemo(() => {
    return (
      <div className="flex justify-end">
        <Button
          size="md"
          variant="ghost"
          color="primary"
          onClick={handleAdd as MouseEventHandler<HTMLButtonElement>}
        >
          {t("add")}
          <Plus size={20} />
        </Button>
      </div>
    );
  }, []);

  return (
    <Table
      isCompact
      bottomContent={topContent}
      aria-label="Billing's Table"
      topContentPlacement="outside"
      bottomContentPlacement="outside"
      classNames={{ wrapper: "min-h-[250px] max-h-[382px] bg-transparent" }}
    >
      <TableHeader columns={columns}>
        {(column) => (
          <TableColumn key={column.uid} className={column.className}>
            {column.name}
          </TableColumn>
        )}
      </TableHeader>
      <TableBody items={content} emptyContent={t("nf_items")}>
        {(item) => (
          <TableRow key={item.id}>{(key) => <TableCell>{renderCell(item, key, item.id)}</TableCell>}</TableRow>
        )}
      </TableBody>
    </Table>
  );
}
