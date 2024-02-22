import { BillingTable, ClientCard, IsEditButton, PrintableInvoiceButton } from "@/components";
import { commonPrice, defaultInvoiceData, useActualContextID, useLang } from "@/utils";
import { Card, CardBody, CardHeader, Input } from "@nextui-org/react";
import { type ReactNode, useState, useEffect } from "react";
import { getUniqueInvoice } from "@/api/invoicing";
import { useQuery } from "@tanstack/react-query";
import { useAppStore } from "@/configs";

import type { TActionCommonBillings, TClients, TPricingsTableItem } from "@/types";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t } = useLang();
  const user = useAppStore((s) => s.user);
  const { id, isNew } = useActualContextID();

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryFn: () => getUniqueInvoice(id),
    queryKey: [`Inventory-Profile-details`, id],
  });

  // Internal State
  const [discount, setDiscount] = useState(0);
  const [editMode, setEditMode] = useState(isNew);
  const [isLoading, setIsLoading] = useState(isFetching);
  const [content, setContent] = useState<Array<TPricingsTableItem>>([]);
  const [invoiceData, setInvoiceData] = useState<TActionCommonBillings>({
    ...defaultInvoiceData,
    EmployeeId: user?.id,
    BillingId: id,
  });

  // SUC => Single Use Consts
  const isFormal = invoiceData.billing_type_id === "1";

  // Functions

  function legalSave() {}

  function macroClick() {
    if (!editMode) {
      setEditMode((old) => !old);
      return;
    }
  }

  function deleteItem(item?: TPricingsTableItem): void {
    setContent((old) => structuredClone(old)?.filter((x) => x.id !== item?.id));
  }

  function updateItemQty(value: string, item: string | number, property: string): void {
    const clone = structuredClone(content);
    const manipulatedIdx = clone.findIndex((x) => x.id === item);
    switch (property) {
      case "quantity":
        clone[manipulatedIdx]["quantity"] = parseInt(value);
        break;
      case "description":
        clone[manipulatedIdx]["description"] = value;
        break;
      case "singlePrice":
        clone[manipulatedIdx]["singlePrice"] = value;
        break;
      case "total":
        clone[manipulatedIdx]["total"] = parseFloat(value);
        break;
    }
    setContent((_) => [...clone]);
  }

  function handleAdd() {
    setContent((old) => [
      ...old,
      {
        id: old.length + 1,
        singlePrice: "0",
        description: "",
        quantity: 1,
        total: 0,
        name: "",
      },
    ]);
  }

  function clientDataCollector({ id }: TClients): void {
    setInvoiceData((old) => ({ ...old, ClientId: id ? parseInt(id + "") : 0 }));
  }

  // Effect

  useEffect(() => {
    if (data && !isFetching) {
    }
    setIsLoading((_) => false);
  }, [data]);

  useEffect(() => {
    const subTotal = content.reduce(
      (prev, curr) => (parseFloat(curr.singlePrice + "") + prev) * parseFloat(curr.quantity + ""),
      0.0
    );
    const discountable = parseFloat((subTotal / 100) * parseFloat(discount + "") + "");
    const preSum = parseFloat(subTotal - discountable + "");
    const ITBIS = !isFormal ? parseFloat((preSum * 0.18).toFixed(2)) : 0;

    setInvoiceData((old) => ({
      ...old,
      iTbis: commonPrice(parseFloat(ITBIS + "")),
      subTotal: commonPrice(parseFloat(subTotal + "")),
      total: commonPrice(parseFloat(preSum + ITBIS + "")),
    }));
  }, [content, discount, invoiceData.billing_type_id]);

  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-2">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} :</p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <div className="flex gap-2 ">
          <PrintableInvoiceButton t={t} billData={{ ...invoiceData, content }} />
          <IsEditButton
            t={t}
            is={editMode}
            isLoading={isLoading}
            pressAction={editMode ? legalSave : macroClick}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 mb-4 md:grid-cols-3">
        <ClientCard t={t} dataCollectorFn={clientDataCollector} data={invoiceData.clientData} />
      </section>

      <BillingTable
        t={t}
        content={content}
        handleAdd={handleAdd}
        handleDelete={deleteItem}
        updateItemQty={updateItemQty}
      />

      <section className="grid grid-cols-2 mt-2" dir="rtl">
        <Card className="md:col-span-2 md:col-end-2 md:w-[50%] xs:w-full border border-foreground" isBlurred>
          <CardHeader className="flex justify-between px-4">
            <h4 className="text-xl font-medium leading-tight">{t("total")}</h4>
          </CardHeader>

          <CardBody className="justify-start gap-4 md:col-end-2">
            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("sub_total")}</label>
              <Input readOnly value={invoiceData.subTotal} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>

            <div className="grid grid-cols-2" dir="ltr">
              <label className="col-span-1">{t("total_discount")}</label>
              <Input
                dir="rtl"
                max={100}
                type="number"
                defaultValue={""}
                variant="bordered"
                value={discount + ""}
                labelPlacement="outside"
                onChange={({ target: { value } }) => setDiscount(value === "" ? 0 : parseFloat(value))}
              />
            </div>
            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("taxes")}</label>
              <Input readOnly value={invoiceData.iTbis} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>

            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("total_to_pay")}</label>
              <Input readOnly value={invoiceData.total} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>
          </CardBody>
        </Card>
      </section>
    </section>
  );
}
