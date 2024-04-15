import { IsEditButton, DetailsDOPSuppliersTable, DetailsUSDSuppliersTable, } from "@/components";
import { Card, CardBody, CardHeader, Checkbox, Input, Tab, Tabs, } from "@nextui-org/react";
import { PurchaseFormSchema, PurchaseFormType, } from "@/configs";
import { type ReactNode, useState, useRef, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { commonPrice, useActualContextID, useLang } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createPucharse, getPucharse, updatePucharse } from "@/api/pucharshing";
import { TPricingsTableItem, TSuppliers, } from "@/types";
import SupplierSideCard from "@/components/ui/formCards/SupplierCard";
import HandBillingTableName from "@/components/ui/tables/HandBillingTableName";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();

  const [purchase, setPurchaseData] = useState({
    subtotal: 0
  })
  const [content, setContent] = useState<Array<TPricingsTableItem>>([]);
  const [supplier, setSupplier] = useState<TSuppliers>();


  // Input manager sampled status

  // Queryed Hooks

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [`Purchase-${id}`],
    queryFn: () => getPucharse(id),
  });

  // Form Hook
  const { handleSubmit, reset, setValue } = useForm<PurchaseFormType>({
    resolver: zodResolver(PurchaseFormSchema),
    defaultValues: {
      id: 0,
      credit: false,
      supplier_id: 0,
      Supplier: {},
      subTotal: 0,
      total: 0,
      items: [],
    },
  });

  // Form Ref
  const formRef = useRef<HTMLFormElement>(null);

  // State
  const [editMode, setEditMode] = useState(isNew);
  // const [selectedValue, setSelectedValue] = useState("1");

  // Functions
  function handleManifest(data: PurchaseFormType) {

    if (!supplier) toast.error(t('select_supplier'))
    let dt = {
      supplier_id: Number(supplier?.id),
      credit: data.credit,
      subTotal: 0,
      total: purchase?.subtotal,
      items: content
    }
    console.log(dt.credit)
    if (isNew) {
      toast.promise(createPucharse(dt), {
        loading: t("loading"),
        success: (response) => {
          nav("/Pucharshing/List", { unstable_viewTransition: true });
          return response ? response?.message : "Ok";
        },
        error: () => {
          // setIsLoading(() => false);
          return t("err_upt_serv");
        },
      });
    } else {
      toast.promise(updatePucharse(dt, id), {
        loading: t("loading"),
        error: t("dn_up_sup"),
        success: (response) => {
          nav("/Pucharshing/List", { unstable_viewTransition: true });
          return response ? response?.message : "Ok";
        },
      });
    }
  }

  function legalSave() {
    const curr = formRef.current;
    if (curr) curr.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
  }

  function macroClick() {
    if (!editMode) {
      setEditMode((old) => !old);
      return;
    }
  }

  function formClean() {
    reset();
    setSupplier({})
    setContent([])

  }

  function handleAdd() {
    setContent((old) => [
      ...old,
      {
        id: old.length + 1,
        itemId: null,
        name: "",
        singlePrice: "0",
        description: "",
        quantity: 1,
        total: 0,

      },
    ]);
  }



  function deleteItem(item?: TPricingsTableItem): void {
    setContent((old) => structuredClone(old)?.filter((x) => x.id !== item?.id));
  }
  function updateItemQty(value: any, item: any, property: string): void {
    const clone = structuredClone(content);
    const manipulatedIdx = clone.findIndex((x) => x.id === item);
    switch (property) {
      case "item":
        // clone[manipulatedIdx]["quantity"] = parseInt(value);
        clone[manipulatedIdx]["name"] = value.name;
        clone[manipulatedIdx]["itemId"] = value.id;
        clone[manipulatedIdx]["singlePrice"] = value.price;
        clone[manipulatedIdx]["description"] = value.description;
        clone[manipulatedIdx]["total"] = Number(clone[manipulatedIdx]["quantity"]) * Number(clone[manipulatedIdx]["singlePrice"]);
        break;
      case "quantity":
        clone[manipulatedIdx]["quantity"] = parseInt(value);
        clone[manipulatedIdx]["total"] = Number(clone[manipulatedIdx]["quantity"]) * Number(clone[manipulatedIdx]["singlePrice"]);
        break;
      case "name":
        clone[manipulatedIdx]["name"] = value;
        break;
      case "description":
        clone[manipulatedIdx]["description"] = value;
        break;

      case "singlePrice":
        clone[manipulatedIdx]["singlePrice"] = value;
        clone[manipulatedIdx]["total"] = Number(clone[manipulatedIdx]["quantity"]) * Number(clone[manipulatedIdx]["singlePrice"]);
        break;
      case "total":
        clone[manipulatedIdx]["total"] = parseFloat(value);
        break;
    }
    setContent((_) => [...clone]);
  }

  useEffect(() => {
    if (data && !isLoading) {

      setValue("id", id);
      setContent(data.items)
      setSupplier(data.Supplier)
      setValue("credit", data?.credit ? data.credit : false )
      if (data.Supplier?.id) {
        setValue("supplier_id", data.Supplier?.id)
      }

    }
  }, [data, isFetching]);


  useEffect(() => {
    if (data && !isFetching) {
      const subTotal = content.reduce(
        (prev, curr) => (parseFloat(curr.singlePrice + "") + prev) * parseFloat(curr.quantity + ""),
        0.0
      );
      //  const discountable = parseFloat((subTotal / 100) * parseFloat(discount + "") + "");
      //const preSum = parseFloat(subTotal - discountable + "");
      //  const ITBIS = !isFormal ? parseFloat((preSum * 0.18).toFixed(2)) : 0;

      setPurchaseData({ subtotal: subTotal });
    }
  }, [content]);

  return (  
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-4">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} : </p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <IsEditButton t={t} is={editMode} pressAction={editMode ? legalSave : macroClick} />
      </section>
      {/* <section className="grid grid-cols-1 gap-4 mb-4 md:grid-cols-2"> */}
      <SupplierSideCard t={t} formRef={formRef} handleManifest={handleManifest} handleSubmit={handleSubmit} formClean={formClean} isNew={isNew} isLoading={isLoading} supplier={supplier} setSupplier={setSupplier} />

      <HandBillingTableName
        t={t}
        content={content}
        handleAdd={handleAdd}
        handleDelete={deleteItem}
        updateItemQty={updateItemQty}

      />
      <section className="grid grid-cols-2 mt-2" dir="rtl">
        <Card className="md:col-span-2 md:col-end-2 md:w-[50%] xs:w-full" isBlurred>
          <CardHeader className="flex justify-between px-4">

            <h4 className="text-xl font-medium leading-tight">{t("total")}</h4>
          </CardHeader>

          <CardBody className="justify-start gap-4 md:col-end-2">
            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("credit")}</label>
              <div className="flex justify-end">
                <Checkbox onValueChange={(e) => {
                  setValue("credit", e)
                }} defaultSelected={data?.credit}></Checkbox>
              </div>
            </div>
            {/* <div className="grid grid-cols-2" dir="ltr">
              <label>{t("sub_total")}</label>
              <Input readOnly value={"543"} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div> */}

            {/* <div className="grid grid-cols-2" dir="ltr">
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
            </div> */}
            {/* <div className="grid grid-cols-2" dir="ltr">
              <label>{t("taxes")}</label>
              <Input readOnly value={invoiceData.iTbis} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div> */}

            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("total")}</label>
              <Input type="number" readOnly value={String(purchase?.subtotal)} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>
          </CardBody>
        </Card>
      </section>

      {/* </section> */}

      {/* <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="DOP" title={t("DOP")}>
          <DetailsDOPSuppliersTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
        <Tab key="USD" title={t("USD")}>
          <DetailsUSDSuppliersTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
      </Tabs> */}


    </section>

  );
}
