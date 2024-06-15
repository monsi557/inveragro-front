import { IsEditButton, } from "@/components";
import { Button, Card, CardBody, CardHeader, Checkbox, Input, Select, SelectItem } from "@nextui-org/react";
import { PurchaseFormSchema, PurchaseFormType, } from "@/configs";
import { type ReactNode, useState, useRef, useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { printPurcharshing, useActualContextID, useLang } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { createPucharse, getPucharse, updatePucharse } from "@/api/pucharshing";
import { TPricingsTableItem, TSuppliers, } from "@/types";
import SupplierSideCard from "@/components/ui/formCards/SupplierCard";
import HandBillingTableName from "@/components/ui/tables/HandBillingTableName";
import { getCurrencyOptionsSelector, getPaymentTypeSelector, getProjecSelector } from "@/api/selector";
import { Trash } from "@phosphor-icons/react";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, } = useLang();
  const { id, isNew, nav } = useActualContextID();

  const [purchase, setPurchaseData] = useState({
    ITbis: 0,
    subtotal: 0
  })
  const [content, setContent] = useState<Array<TPricingsTableItem>>([]);
  const [supplier, setSupplier] = useState<TSuppliers>();
  const [selectedProject, setSelectedProject] = useState(1)
  const [selectedPay, setSelectedPay] = useState(1)
  const [selectedCurrency, setSelectedCurrency] = useState(1)
  const [invoiceDate, setInvoiceData] = useState('2024-04-09')
  const [voucher, setVoucher] = useState(" ")
  const [methodpaySelector, setMethodpaySelector] = useState("1")
  const [others, setOthers] = useState(0)
  const [isSelected, setIsSelected] = useState(true);



  // Input manager sampled status
  // Queryed Hooks

  const { data, isLoading, isFetching } = useQuery({
    queryKey: [`Purchase-${id}`],
    queryFn: () => getPucharse(id),
  });

  const { data: currencyOptions, isLoading: currencyOptionsLoading } = useQuery({
    queryKey: ["select-currencyOptions"],
    queryFn: getCurrencyOptionsSelector,
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["select-projectSelector"],
    queryFn: getProjecSelector,
  });

  const { data: paymentType, isLoading: paymentTypeLoading } = useQuery({
    queryKey: ["select-paymentType"],
    queryFn: getPaymentTypeSelector,
  });

  // Form Hook
  const { handleSubmit, reset, setValue, register } = useForm<PurchaseFormType>({
    resolver: zodResolver(PurchaseFormSchema),
    defaultValues: {
      id: 0,
      credit: false,
      supplier_id: 0,
      Supplier: {},
      subTotal: 0,
      total: 0,
      currency_type_id: 1,
      items: [],
      invoice_date: '2024-04-12'
    },
  });

  // Form Ref
  const formRef = useRef<HTMLFormElement>(null);

  // State
  const [editMode, setEditMode] = useState(isNew);
  // const [selectedValue, setSelectedValue] = useState("1");

  // Functions
  function handleManifest(data: PurchaseFormType) {

    if (!supplier) return toast.error(t('select_supplier'))
    if (purchase?.subtotal === 0) return toast.error(t('select_item'))
    let dt = {
      supplier_id: Number(supplier?.id),
      credit: data.credit,
      iTbis: purchase.ITbis ? Number(purchase.ITbis) : 0,
      subTotal: 0,
      total: purchase?.subtotal,
      currency_type_id: Number(selectedCurrency), 
      items: content,
      project_id: Number(selectedProject),
      payment_type_id: Number(selectedPay),
      invoice_date: invoiceDate,
      voucher: voucher,
      others: others,
      method_type_id: Number(methodpaySelector),
      isformal: isSelected,
    }
    if (isNew) {
      toast.promise(createPucharse(dt), {
        loading: t("loading"),
        success: (response) => {
          nav("/Pucharshing/List", { unstable_viewTransition: true });
          return response ? response?.message : "Ok";
        },
        error: () => {
          // setIsLoading(() => false);
          return t("err_upt_purcharse");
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
    setContent([])

  }

  function handleAdd() {
    setContent((old) => [
      ...old,
      {
        id: old.length + 1,
        itemId: null,
        name: "",
        singlePrice: 0,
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
        clone[manipulatedIdx]["total"] = (value);
        break;
    }
    setContent((_) => [...clone]);
  }

  useEffect(() => {
    if (data && !isLoading) {
      if (!isNew) {
        setValue("id", id);
        setContent(data?.items)
        setSupplier(data?.Supplier)
        setValue("credit", data?.credit ? data.credit : false)
        setValue("currency_type_id", data?.currency_type_id ? data?.currency_type_id : 1)
        setSelectedCurrency(data?.currency_type_id ? data?.currency_type_id : 1)
        setValue("project_id", data?.project_id ? data.project_id : 1)
        setSelectedProject(data?.project_id ? data.project_id : 1)
        setValue("payment_type_id", Number(data.payment_type_id))
        setInvoiceData(data.invoice_date ? data.invoice_date : undefined)
        setSelectedPay(data?.payment_type_id ? Number(data?.payment_type_id) : 1)
        if (data?.Supplier?.id) {
          setValue("supplier_id", data.Supplier?.id)
        }
        setVoucher(data?.voucher ? data?.voucher : "")
        setMethodpaySelector(String(data?.method_type_id))
        setOthers(data.others ? data.others : 0)
        setIsSelected(data?.isformal !== undefined ? data?.isformal : true)
        // setValue('invoice_date', data?.invoice_date)
      }


    }
  }, [data, isFetching]);

  useEffect(() => {
    if (data && !isFetching) {
      const subTotal = content.reduce(
        (prev, curr) => (parseFloat(curr.singlePrice + "") + prev) * parseFloat(curr.quantity + ""),
        0.0
      );
      // const discountable = parseFloat((subTotal / 100) + "");
      //  console.log(discountable)
      const preSum = parseFloat(String(subTotal));
      let ITBIS = parseFloat((preSum * 0.18).toFixed(2));
      if (!isSelected) ITBIS = 0

      setPurchaseData({ ITbis: ITBIS, subtotal: subTotal + others + ITBIS });
    }
  }, [content, others, isSelected, isFetching]);

  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-4">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} : </p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <div>
          <Button color="default" onPress={() => printPurcharshing({
            head: [[t("quantity"), t("name"), t("desc"), t("price"), t("import")]],
            body: [[]],
            voucher: voucher,
            clientData: supplier,
            billData: content,
            purcharse: purchase,
            others: others,
            date: invoiceDate,
            currency: selectedCurrency
          })}
            className="my-4 mx-2"
            variant="ghost">
            {t("print")}
          </Button>
          <IsEditButton t={t} is={editMode} pressAction={editMode ? legalSave : macroClick} />

        </div>
      </section>
      {/* <section className="grid grid-cols-1 gap-4 mb-4 md:grid-cols-2"> */}
      <SupplierSideCard
        t={t}
        formRef={formRef}
        handleManifest={handleManifest}
        handleSubmit={handleSubmit}
        formClean={formClean}
        isNew={isNew}
        isLoading={isLoading}
        supplier={supplier}
        setSupplier={setSupplier} />
      <Card className="my-5 w-md">
        <CardHeader className="flex justify-between">
          <p className="text-xl">{t("purchashing_data")}</p>
          {isNew && (
            <Button onPress={formClean} isLoading={isLoading} color="danger" variant="ghost">
              {!isLoading && (
                <>
                  {t("reset_form")}
                  <Trash size={20} />
                </>
              )}
            </Button>
          )}
        </CardHeader>
        <CardBody className="grid grid-cols-2 gap-4 pt-2 pb-2 md:grid-cols-1 ">
          <Input
            type="date"
            label={t("purchase_date")}
            //              errorMessage={errors?.invoice_date}
            value={invoiceDate.slice(0, 10)}
            variant="bordered"
            onChange={(e) => {
              setInvoiceData(new Date(e.target.value).toISOString())
              //setInvoiceData({ ...invoiceData, invoice_date: e.target.value })
            }}
            labelPlacement="outside"
            onValueChange={() => { }}
          />
          <Select
            isRequired
            variant="bordered"
            label={t("method_pay")}
            onChange={({ target: { value } }) => { setMethodpaySelector(value) }}
            labelPlacement="outside"
            // errorMessage={errors?.method_type_id}
            selectedKeys={methodpaySelector ? String(methodpaySelector) : ""}
          >
            <SelectItem key={1} value={1}>
              Efectivo
            </SelectItem>
            <SelectItem key={2} value={2}>
              Transferencia
            </SelectItem>
            <SelectItem key={3} value={3}>
              Ck
            </SelectItem>
            <SelectItem key={4} value={4}>
              Tarjeta de credito
            </SelectItem>

          </Select>
          <Input
            label={t("Voucher")}
            variant="bordered"
            labelPlacement="outside"
            value={voucher}
            onChange={(e) => {
              setVoucher(e.target.value)
            }}
          />
          <Select
            isRequired
            className=""
            variant="bordered"
            label={t("select_currency")}
            labelPlacement="outside"
            // errorMessage={formState.errors?.currency_type_id?.message}
            items={currencyOptions ?? []}
            selectedKeys={[(selectedCurrency ?? 1).toString()]}
            isLoading={currencyOptionsLoading}
            {...register("currency_type_id", { onChange: ({ target: { value: v } }) => setSelectedCurrency(+v) })}
          // selectedKeys={invoiceData?.currency_type_id ? String(invoiceData?.currency_type_id) : "0"}
          >

            {(item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
          </Select>
          <Select

            className=""
            variant="bordered"
            label={t("projects")}

            labelPlacement="outside"
            // errorMessage={formState.errors?.project_id?.message}
            items={projects ?? []}
            isLoading={projectsLoading}
            {...register("project_id", { onChange: ({ target: { value: v } }) => setSelectedProject(+v) })}
            selectedKeys={[(selectedProject ?? 1).toString()]}
          >

            {(item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
          </Select>

          <Select
            isRequired
            variant="bordered"
            label={t("pay_type")}
            labelPlacement="outside"
            // errorMessage={formState?.errors?.payment_type_id?.message}
            selectedKeys={[(selectedPay ?? 1).toString()]}
            {...register("payment_type_id", { onChange: ({ target: { value: v } }) => setSelectedPay(+v) })}
            items={paymentType ?? []}
            isLoading={paymentTypeLoading}

          >
            {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
          </Select>
        </CardBody>
      </Card>


      <HandBillingTableName
        t={t}
        content={content}
        handleAdd={handleAdd}
        handleDelete={deleteItem}
        updateItemQty={updateItemQty}

      />
      <section className="grid grid-cols-2 mt-2" dir="rtl">
        <Card className="md:col-span-2 md:col-end-2 md:w-[50%] xs:w-full" isBlurred>
          <CardHeader className="flex justify-between px-4 gap-2">
            <h4 className="text-xl font-medium leading-tight">{t("total")}</h4>


          </CardHeader>

          <CardBody className="justify-start gap-4 md:col-end-2">
            {/* <div className="grid grid-cols-2" dir="ltr">
              <label>{t("credit")}</label>
              <div className="flex justify-end">
                <Checkbox onValueChange={(e) => {
                  setValue("credit", e)
                }} defaultSelected={data?.credit}></Checkbox>
              </div>
            </div> */}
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
              <label>{t("Con Impuestos")}</label>
              <Checkbox isSelected={isSelected} onValueChange={setIsSelected}>

              </Checkbox>
            </div>
            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("taxes")}</label>
              <Input type="number" readOnly value={String(purchase?.ITbis)} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>
            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("Otros impuestos")}</label>
              <Input type="number" value={String(others)} dir="rtl" labelPlacement="outside" variant="bordered"
                onChange={(e) => setOthers(Number(e.target.value))} />
            </div>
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
