import { ICommonDetailTableProps } from "@/types";
import { commonPrice } from "@/utils";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, getKeyValue, Spinner } from "@nextui-org/react";


export interface IClientInventory extends ICommonDetailTableProps {
    data: {
        id: number;
        client_id: number;
        custom_price: number;
        Inventory_Services: {
            id: number;
            name: string;
            cost: number;
            price: number;
        }
    }[];
    loading: boolean;
    isFetching: boolean;
    onRowAction: (id: any) => void;
}

export default function App(props: IClientInventory) {
    // const { t, changeLang, nav, id, isDisabled } = props;
    const { t, data, loading, isFetching, onRowAction} = props;

    const columns = [
        {
            key: "id",
            label: `${t("id")}`
        },
        {
            key: "Inventory_Services",
            label: `${t("product")}`
        },
        {
            key: "custom_price",
            label: `${t("sell_price")}`,
        },
        {
            key: "create_time",
            label: `${t("create_time")}`,
        },
        {
            key: "update_time",
            label: `${t("update_time")}`
        }
    ];
    {
        if (data) {
            return (
                <Table
                  //  selectionMode="single"
                    onSelectionChange={(e)=>onRowAction(new Set(e))}
                    aria-label="Inventory Table">
                    <TableHeader columns={columns}>
                        {(column) => <TableColumn key={column.key}>{column.label}</TableColumn>}
                    </TableHeader>
                    <TableBody items={data} isLoading={loading} emptyContent={isFetching ? <Spinner color="primary" /> : t("nf_inv")}>
                        {(item) => {
                            return (
                                <TableRow key={item?.id}>
                                    {(columnKey) => {
                                        if (columnKey === "Inventory_Services") {
                                            return <TableCell>{getKeyValue(item, columnKey).name}</TableCell>
                                        }
                                        if (columnKey === "custom_price") {
                                            return <TableCell className="font-[500]">{commonPrice(getKeyValue(item, columnKey))}</TableCell>
                                        }
                                        return <TableCell>{getKeyValue(item, columnKey)}</TableCell>
                                    }
                                    }
                                </TableRow>
                            )
                        }
                        }
                    </TableBody>
                </Table>
            )
        };
    }
}
