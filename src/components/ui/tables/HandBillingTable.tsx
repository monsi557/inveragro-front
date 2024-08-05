import { Button, Input, Select, SelectItem, Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from "@nextui-org/react";
import { type MouseEventHandler, type ReactNode, type Key, useCallback, useMemo, useEffect, useState, } from "react";
import { Plus, XCircle } from "@phosphor-icons/react";
import { commonPrice } from "@/utils";


import type { GTableHeader, IBillingTableProps, TPricingsTableItem } from "@/types";
import { getClientServicesandProduct, } from "@/api/invoicing";


export default function HandBillingTable(props: IBillingTableProps): ReactNode {
  const { t, content, updateItemQty, handleDelete, handleAdd } = props;

  const columns: GTableHeader<TPricingsTableItem> = [
    { name: t("delete"), uid: "Actions", className: "text-left" },
    { name: t("quantity"), uid: "quantity" },
    { name: t("articulo"), uid: "name", className: "w-full" },
    // { name: t("unit"), uid: "description",  },
    { name: t("price"), uid: "singlePrice", className: "text-end" },
    { name: t("import"), uid: "total", className: "text-end" },
  ];

  const [items, setItems] = useState([])
  
  useEffect(() => {
    // getServicesandProduct().then((res: any): any => {
    //   console.log(res)
    //   setItems(res)
    //   // console.log(res)
    // })

  //  if (props.clientId !== undefined && props.clientId !== 0) {
      getClientServicesandProduct(props.clientId).then((res: any): any => {
        setItems(res)
        // console.log(res)
      })
   // }
  }, [props.clientId])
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

            // <Input
            //   min={1}
            //   size="sm"
            //   className="w-full"
            //   variant="bordered"
            //   value={item?.name + ""}
            //  // onChange={({ target: { value } }) => updateItemQty(value, id, "name")}
            //   endContent={<>
            <Select
              size="sm"
              placeholder={item?.name ?  item?.name:"Selecione un articulo"}
              className="w-full p-0"
              variant="bordered"
            
          ///  defaultSelectedKeys={item.itemId ? String(item.itemId) : ""}
               selectedKeys={item.itemId ? [String(item.itemId)] : ""}
              onChange={(e) => {
                if (e !== null) {

                    
                  const res: any = items.filter((art: any) => art.id === Number(e.target.value))
                  console.log(res)
                  // setItems(newItems)
                  updateItemQty(res[0], id, "item");

                  // updateItemQty(res[0]?.description, id, "description");
                }
              }}
            >
              {items.map((e: any) => {
                return (
                  <SelectItem key={e.id} value={e} >
                    {e.name}
                  </SelectItem>
                )
              })
              }
            </Select>
            //   </>
            //   }
            ///>




          );
        // case "description":
        //   return (
        //     <Input
        //       min={1}
        //       size="sm"
        //       type="text"
        //       className="w-[100px]"
        //       variant="bordered"
        //       value={item?.description + ""}
        //       onChange={({ target: { value } }) => updateItemQty(value, id, "description")}
        //     />
        //   );
        case "singlePrice":
          return (
            <div className="flex content-end justify-end w-full">
              <Input
              readOnly={true}
                type="number"
                size="sm"
                className="w-24"
                startContent="$"
                variant="bordered"
                value={item.singlePrice + ""}
                onChange={({ target: { value } }) => updateItemQty(value, id, "singlePrice")}
              />
            </div>
          );
        case "total":
          return (
            <p className="text-end">
              {commonPrice(parseFloat(item.quantity.toString() ?? "1") * ((Number(item.singlePrice)) ?? 1))}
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
