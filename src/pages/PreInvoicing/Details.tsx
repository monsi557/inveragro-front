import { BillingTable, ClientCardPrebill, IsEditButton } from "@/components";
import { commonPrice, defaultInvoiceData, offsetHorario, setCommonPrice, useActualContextID, useLang, } from "@/utils";
import { Button, Card, CardBody, CardHeader, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@nextui-org/react";
import { type ReactNode, useState, useEffect } from "react";
import { createFromPreInvoice, createInvoice, deleteInvoiceDOP, getUniqueInvoice, getUniqueInvoiceUS, updateInvoice } from "@/api/Preinvoicing";
import { useQuery } from "@tanstack/react-query";
import { PreInvoiceFormSchema, PreInvoiceFormType, useAppStore } from "@/configs";

import type { TActionCommonBillings, TClients, TPricingsTableItem } from "@/types";
import { toast } from "sonner";
import { z } from "zod";
import { getBillingTypeSelector, getCurrencyOptionsSelector, getProjecSelector } from "@/api/selector";
import generateTicket from "@/utils/CreateTicket/ticket";
import { addMinutes, format } from "date-fns";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t } = useLang();
  const user = useAppStore((s) => s.user);

  const { isUS, id, isNew, nav } = useActualContextID();
  //@ts-ignore
  const [base64, setBase64] = useState('');
  //@ts-ignore
  const [message, setMessage] = useState('');

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryFn: () => isUS ? getUniqueInvoiceUS(id) : getUniqueInvoice(id),
    queryKey: [`Inventory-Profile-details`, id],
  });

  const { data: currencyOptions, isLoading: currencyOptionsLoading } = useQuery({
    queryKey: ["select-currencyOptions"],
    queryFn: getCurrencyOptionsSelector,
  });

  const { data: billingType, isLoading: billingTypeLoading } = useQuery({
    queryKey: ["select-billingType"],
    queryFn: getBillingTypeSelector,
  });

  // const { data: paymentType, isLoading: paymentTypeLoading } = useQuery({
  //   queryKey: ["select-paymentType"],
  //   queryFn: getPaymentTypeSelector,
  // });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["select-projectSelector"],
    queryFn: getProjecSelector,
  });

  // Internal State
  //@ts-ignore
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [discount, setDiscount] = useState(0);
  const [editMode, setEditMode] = useState(isNew);
  const [isLoading, setIsLoading] = useState(isFetching);
  const [content, setContent] = useState<Array<TPricingsTableItem>>([]);
  const [billingTypeSelector, setBillingTypeSelector] = useState(new Set([]));
  const [projectSelector, setProjectSelector] = useState(new Set([]));
  //const [show, setShow] = useState(false)
  const [methodpaySelector, setMethodpaySelector] = useState(new Set([]))
  const [isFormal, setIsFormal] = useState(true)
  const [isItbis, setIsItbis] = useState(false)
  const [isItbisConstruction, setIsItbisConstruction] = useState(false)
  const [discountWithPorcent, setDiscountWithPorcent] = useState(true)
  const [invoiceData, setInvoiceData] = useState<TActionCommonBillings>({
    ...defaultInvoiceData,
    currency_type_id: 1,
    credit: false,
    EmployeeId: user?.id,
    BillingId: id,


    // Billing_data: content
  });
  const date = format(addMinutes(new Date(), offsetHorario), 'dd/MM/yyyy')
  const [errors, setErrors] = useState<object>([])
  const [indirectCosts, setIndirectCosts] = useState<any>(
    {
      technical_direction: {
        cant: 0,
        price: 0,
        total: 0
      },
      administrative_expenses: {
        cant: 0,
        price: 0,
        total: 0
      },
      transport: {
        cant: 0,
        price: 0,
        total: 0
      },
      social_security: {
        cant: 0,
        price: 0,
        total: 0
      },
      reimbursable_insurance: {
        cant: 0,
        price: 0,
        total: 0
      },
      tax: {
        cant: 0,
        price: 0,
        total: 0
      },
      sureties: {
        cant: 0,
        price: 0,
        total: 0
      },
      employment_benefits: {
        cant: 0,
        price: 0,
        total: 0
      }

    }
  )

  // SUC => Single Use Consts
  // const isFormal = invoiceData.billing_type_id === "1";

  // Functions
  const onGenerateTicket = async (output: any) => {
    setBase64('');
    setMessage('');
    if (content.length < 1) return toast.error(t("Agrega articulos al detalle de la factura"))
    const res = content.map((item: any) => {
      const name = item?.name ? item?.name : item?.name
      return [
        { text: name, style: 'tProductsBody', alignment: 'left', colSpan: 1, },
        { text: String(item.quantity), style: 'tProductsBody', alignment: 'center', colSpan: 0.7 },
        { text: String(commonPrice(Number(item.singlePrice))), style: 'tProductsBody', alignment: 'right', colSpan: 0.7 },
        { text: String(commonPrice(Number(item.total))), style: 'tProductsBody', alignment: 'right', colSpan: 0.7 },
      ]
    })
    if (!invoiceData?.ClientId) return toast.error(t("select_client"))



    const response = await generateTicket(output, {
      notes: "",
      client_Id: Number(invoiceData.ClientId),
      suppliers_Id: 1,
      currency_rate: 0,
      created_by_id: Number(invoiceData?.ClientId),
      total_ammount: invoiceData.total !== undefined ? parseFloat(invoiceData.total.replace(/[^0-9.-]+/g, "")) : 0,
      // @ts-ignore
      total_discount: discountWithPorcent ? discount + "%" : commonPrice(discount),
      billing_type_id: Number(invoiceData?.clientData?.billing_type_id),
      payment_type_id: Number(invoiceData?.clientData?.payment_type_id),
      method_type_id: Number(invoiceData?.clientData?.method_type_id),
      currency_type_id: 1,
      detail_type_id: 0,
      rnc: "",
      invoice_items: res,
      indirect_costs: indirectCosts,
      credit: invoiceData?.credit,
      invoice_date: date,
      project_id: Number.isNaN(Number(projectSelector)) ? null : Number(projectSelector),

      subtotal: invoiceData.subTotal ? setCommonPrice(invoiceData.subTotal) : 0,
      iTbis: invoiceData.iTbis ? setCommonPrice(invoiceData.iTbis) : 0,
      iTbisConstruction: invoiceData.iTbisConstruction ? setCommonPrice(invoiceData.iTbisConstruction) : 0,
      isItbis: isItbis,
      isItbisConstruction: isItbisConstruction,
      comment: invoiceData?.comment,
    },
      user,
      invoiceData.clientData,
    );


    // @ts-ignore
    if (!response?.success) {
      // @ts-ignore
      alert(response?.message);
      return;
    }

    if (output === 'b64') {
      // @ts-ignore
      setBase64(response?.content ?? '');
    }
    // @ts-ignore
    setMessage(response?.message);

    setTimeout(() => {
      setMessage('');
    }, 2000);
  };



  // Ref's

  // Form Hook
  async function legalSave() {

    if (!invoiceData?.ClientId) return toast.error(t("select_client"))
    if (content.length < 1) return toast.error(t("Agrega articulos al detalle de la factura"))



    // if (Number(invoiceData.billing_type_id) === 1 && (!invoiceData?.rnc || invoiceData.rnc === "")) return toast.error(t("select_rnc"))

    let updatedata: PreInvoiceFormType = {
      notes: "",
      client_Id: Number(invoiceData.ClientId),
      suppliers_Id: 1,
      currency_rate: 0,
      created_by_id: Number(invoiceData?.ClientId),
      total_ammount: invoiceData.total !== undefined ? parseFloat(invoiceData.total.replace(/[^0-9.-]+/g, "")) : 0,
      total_discount: discount,
      billing_type_id: Number(invoiceData?.clientData?.billing_type_id),
      payment_type_id: Number(invoiceData?.clientData?.payment_type_id),
      method_type_id: Number(invoiceData?.clientData?.method_type_id),
      currency_type_id: 1,
      detail_type_id: 0,
      rnc: "",
      invoice_items: content,
      indirect_costs: indirectCosts,
      credit: invoiceData?.credit,
      invoice_date: new Date(),
      project_id: 1,
      subtotal: invoiceData.subTotal ? setCommonPrice(invoiceData.subTotal) : 0,
      iTbis: invoiceData.iTbis ? setCommonPrice(invoiceData.iTbis) : 0,
      iTbisConstruction: invoiceData.iTbisConstruction ? setCommonPrice(invoiceData.iTbisConstruction) : 0,
      isItbis: isItbis,
      isItbisConstruction: isItbisConstruction,
      comment: invoiceData?.comment,
      discountByPorcent: discountWithPorcent

    }

    try {
      PreInvoiceFormSchema.parse(updatedata);

      // Los datos son válidos, haz algo con ellos
      if (isNew) {
        toast.promise(createInvoice(updatedata), {
          loading: t("loading"),
          error: (e) => {
            setIsLoading(() => false);
            if (e?.message) return e?.message
            else return t("asegurece de llenar los campos correctamente e intente denuevo");
          },
          success: () => {
            nav("/PreInvoicing/List", { unstable_viewTransition: true });
            return t("dn_cre_serv");
          },
        });
      }
      else {
        toast.promise(updateInvoice(updatedata, data.id), {
          loading: t("loading"),
          error: () => {
            setIsLoading(() => false);
            return t("err_cre_serv");
          },
          success: () => {
            nav("/PreInvoicing/List", { unstable_viewTransition: true });
            return t("dn_upt_serv");
          },
        });
      }
    } catch (error) {
      // Los datos no son válidos, actualiza los errores
      if (error instanceof z.ZodError) {
        console.log(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}))
        setErrors(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}));
      }
    }

  }

  async function legalSaveInvoice() {
    if (!invoiceData?.ClientId) return toast.error(t("select_client"))
    if (content.length < 1) return toast.error(t("Agrega articulos al detalle de la factura"))
    if (invoiceData?.clientData?.billing_type_id) return toast.error(t("select_billing"))
    if (invoiceData?.clientData?.payment_type_id) return toast.error(t("select_payment"))
    if (invoiceData?.clientData?.method_type_id) return toast.error(t("select_method_pay"))

    // if (Number(invoiceData.billing_type_id) === 1 && (!invoiceData?.rnc || invoiceData.rnc === "")) return toast.error(t("select_rnc"))

    let updatedata: PreInvoiceFormType = {
      id: data.id,
      notes: "",
      client_Id: Number(invoiceData.ClientId),
      suppliers_Id: 1,
      currency_rate: 0,
      created_by_id: Number(invoiceData?.ClientId),
      total_ammount: invoiceData.total !== undefined ? parseFloat(invoiceData.total.replace(/[^0-9.-]+/g, "")) : 0,
      total_discount: discount,
      billing_type_id:invoiceData?.clientData?.billing_type_id ? Number(invoiceData?.clientData?.billing_type_id) : Number(invoiceData?.billing_type_id),
      payment_type_id: invoiceData?.clientData?.payment_type_id ? Number(invoiceData?.clientData?.payment_type_id) : Number(invoiceData?.payment_type_id),
      method_type_id: invoiceData?.clientData?.method_type_id ? Number(invoiceData?.clientData?.method_type_id) : Number(invoiceData?.method_type_id),
      currency_type_id: 1,
      detail_type_id: 0,
      rnc: "",
      invoice_items: content,
      indirect_costs: indirectCosts,
      credit: invoiceData?.credit,
      invoice_date: new Date(),
      project_id: 1,
      subtotal: invoiceData.subTotal ? setCommonPrice(invoiceData.subTotal) : 0,
      iTbis: invoiceData.iTbis ? setCommonPrice(invoiceData.iTbis) : 0,
      iTbisConstruction: invoiceData.iTbisConstruction ? setCommonPrice(invoiceData.iTbisConstruction) : 0,
      isItbis: isItbis,
      isItbisConstruction: isItbisConstruction,
      comment: invoiceData?.comment,
      discountByPorcent: discountWithPorcent

    }

    try {
      PreInvoiceFormSchema.parse(updatedata);



      toast.promise(createFromPreInvoice(updatedata), {
        loading: t("loading"),
        error: () => {
          setIsLoading(() => false);
          return t("err_cre_serv");
        },
        success: () => {
          nav("/Invoicing/List", { unstable_viewTransition: true });
          return t("dn_upt_serv");
        },
      });

    } catch (error) {
      // Los datos no son válidos, actualiza los errores
      if (error instanceof z.ZodError) {
        console.log(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}))
        setErrors(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}));
      }
    }

  }


  function macroClick() {

    if (!editMode) {
      setEditMode((old) => !old);
      return;
    }

  }

  function deleteInvoice() {
    toast.promise(deleteInvoiceDOP(data.id), {
      loading: t("loading"),
      error: () => {
        setIsLoading(() => false);
        return t("err_cre_serv");
      },
      success: () => {
        nav("/Invoicing/List", { unstable_viewTransition: true });
        return t("inv_delete");
      },
    })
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
        //    clone[manipulatedIdx]["description"] = value.description;
        clone[manipulatedIdx]["quantity_box"] = parseInt(value.quantity_box);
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

  function clientDataCollector({ id }: TClients): void {
    setInvoiceData((old) => ({ ...old, ClientId: id ? parseInt(id + "") : 0 }));
  }

  // Effect
  useEffect(() => {
    if (data && !isFetching) {

      setDiscount(data?.total_discount ? data?.total_discount : 0)
      if (data.Details) {
        const items = data.Details.map((e: any, index: number) => {

          return {
            id: index + 1,
            name: e.Product_or_Service?.name ? e.Product_or_Service.name : e.name,
            description: e.Product_or_Service?.description ? e.Product_or_Service.description : e.description,
            quantity: e.quantity,
            quantity_box: e.Product_or_Service?.quantity_box ? e.Product_or_Service.quantity_box : e.quantity_box,
            singlePrice: e.price,
            itemId: e.Product_or_Service?.id ? e.Product_or_Service.id : null,
            total: e.total

          }
        })
        setContent(items)
      }
      if (!isNew) {

        setInvoiceData({
          ...invoiceData,
          clientData: data.Client,
          total: data.total_ammount,
          subTotal: data.subTotal !== undefined ? data.subtotal : 0,
          iTbis: data.iTbis !== undefined ? data?.iTbis : 0,
          iTbisConstruction: data?.isItbisConstruction !== undefined ? data?.isItbisConstruction : 0,
          billing_type_id: data?.billing_type_id,
          payment_type_id: data?.payment_type_id,
          currency_type_id: data?.currency_type_id,
          rnc: data?.rnc,
          ClientId: !isNew ? data?.Client.id : 1,
          credit: data.credit,
          invoice_date: data?.invoice_date.slice(0, 10),
          comment: data?.comment,
        })
        setDiscountWithPorcent(data?.discountByPorcent ? data?.discountByPorcent : true)
        setProjectSelector(data.project_id)
        setMethodpaySelector(data.method_type_id)
        // @ts-ignore
        const indirec = {
          technical_direction: { cant: data.indirect_costs[0]?.cant, price: data.indirect_costs[0]?.price, total: data.indirect_costs[0]?.total, id: data.indirect_costs[0]?.id },
          administrative_expenses: { cant: data.indirect_costs[1]?.cant, price: data.indirect_costs[1]?.price, total: data.indirect_costs[1]?.total, id: data.indirect_costs[1]?.id },
          transport: { cant: data.indirect_costs[2]?.cant, price: data.indirect_costs[2]?.price, total: data.indirect_costs[2]?.total, id: data.indirect_costs[2]?.id },
          social_security: { cant: data.indirect_costs[3]?.cant, price: data.indirect_costs[3]?.price, total: data.indirect_costs[3]?.total, id: data.indirect_costs[3]?.id },
          reimbursable_insurance: { cant: data.indirect_costs[4]?.cant, price: data.indirect_costs[4]?.price, total: data.indirect_costs[4]?.total, id: data.indirect_costs[4]?.id },
          tax: { cant: data.indirect_costs[5]?.cant, price: data.indirect_costs[5]?.price, total: data.indirect_costs[5]?.total, id: data.indirect_costs[5]?.id },
          sureties: { cant: data.indirect_costs[6]?.cant ? data.indirect_costs[6]?.cant : 0, price: data.indirect_costs[6]?.price ? data.indirect_costs[6]?.price : 0, total: data.indirect_costs[6]?.total ? data.indirect_costs[6]?.total : 0, id: data.indirect_costs[6]?.id ? data.indirect_costs[6]?.id : null },
          employment_benefits: { cant: data.indirect_costs[7]?.cant ? data.indirect_costs[7]?.cant : 0, price: data.indirect_costs[7]?.price ? data.indirect_costs[7]?.price : 0, total: data.indirect_costs[7]?.total ? data.indirect_costs[7]?.total : 0, id: data.indirect_costs[7]?.id ? data.indirect_costs[7]?.id : null },
        }

        setIsFormal(data?.billing_type_id === 2 ? false : true)
        setIsItbis(data?.isItbis !== undefined ? data?.isItbis : true)
        setIsItbisConstruction(data?.isItbisConstruction !== undefined ? data?.isItbisConstruction : false)
        setIndirectCosts(indirec)
      }
    }
    setIsLoading((_) => false);
  }, [data, isFetching]);

  useEffect(() => {
    if (data && !isFetching) {

      const subTotal = content.reduce(
        (prev, curr) => (curr?.total + prev),
        0.0
      );
      let discountable = 0
      if (!invoiceData.clientData?.discount_by_box) {

        discountable = parseFloat((subTotal / 100) * parseFloat(discount + "") + "");
      } else {
        //aqui va el descuento por caja
        content.forEach((item) => {
          let boxes = 0
          boxes = item?.quantity_box && item.quantity >= item.quantity_box ? item.quantity / item.quantity_box : 0
          discountable += parseInt(String(boxes)) * 5
        });
        setDiscount(parseFloat(String(discountable)))
      }
      const preSum = parseFloat(subTotal - discountable + "");
      let ITBIS = isFormal ? parseFloat((preSum * 0.18).toFixed(2)) : 0;

      if (!isItbis) ITBIS = 0
      let ITBISFORSERVICE = parseFloat((preSum * 0.18).toFixed(2));
      let ITBISCONSTRICTION = ITBISFORSERVICE * 0.1
      if (!isItbisConstruction) ITBISCONSTRICTION = 0

      setInvoiceData((old) => ({
        ...old,
        indirectCosts: indirectCosts,
        iTbisConstruction: commonPrice(parseFloat(ITBISCONSTRICTION + "")),
        iTbis: commonPrice(parseFloat(ITBIS + "")),
        subTotal: commonPrice(parseFloat(indirectCosts.technical_direction.total + indirectCosts.administrative_expenses.total + indirectCosts.transport.total + indirectCosts.social_security.total + indirectCosts.reimbursable_insurance.total + indirectCosts.tax.total + indirectCosts?.sureties?.total + indirectCosts?.employment_benefits?.total + subTotal + "")),
        total: commonPrice(parseFloat(indirectCosts.technical_direction.total + indirectCosts.administrative_expenses.total + indirectCosts.transport.total + indirectCosts.social_security.total + indirectCosts.reimbursable_insurance.total + indirectCosts.tax.total + indirectCosts.sureties.total + indirectCosts.employment_benefits.total + preSum + ITBIS + ITBISCONSTRICTION + "")),
      }));
    }
  }, [content, discount, invoiceData.billing_type_id, invoiceData.payment_type_id, invoiceData.currency_type_id, indirectCosts, isItbis, isItbisConstruction, discountWithPorcent, invoiceData.ClientId]);
  return (<>
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-2 flex-wrap md:flex-nowrap">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} :</p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <div className="flex gap-2 flex-wrap md:flex-nowrap">
          {/* {editMode ? <Button color="danger" variant="bordered"  >
            {t("delete")}
          </Button> : ""} */}

          {!isNew ? <Button color="success" variant="bordered" onClick={legalSaveInvoice}>
            Generar factura

          </Button> : ""}
          {/* <Button color="primary" onClick={() => onGenerateTicket('b64')}>
            IMPRIMIR TICKET
          </Button> */}
          <Button color="primary" onClick={() => onGenerateTicket('download')}>
            Imprimir
          </Button>
          {/* <PrintableInvoiceButton t={t} billData={{ ...invoiceData, content }} voucher={voucher} date={invoiceData.invoice_date} isItbis={isItbis} isItbisConstruction={isItbisConstruction} setShow={setShow} show={show} /> */}
          <IsEditButton
            t={t}
            is={editMode}
            isLoading={isLoading}
            pressAction={editMode ? legalSave : macroClick}
          />

        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 mb-4 md:grid-cols-1">
        <ClientCardPrebill t={t}
          dataCollectorFn={clientDataCollector}
          data={invoiceData.clientData}
          invoiceData={invoiceData ? invoiceData : undefined}
          setInvoiceData={setInvoiceData}
          errors={errors}
          indirectCosts={indirectCosts}
          setIndirectCosts={setIndirectCosts}
          currencyOptions={currencyOptions}
          currencyOptionsLoading={currencyOptionsLoading}
          billingType={billingType}
          billingTypeLoading={billingTypeLoading}
          billingTypeSelector={billingTypeSelector}
          setBillingTypeSelector={setBillingTypeSelector}
          // paymentType={paymentType}
          // paymentTypeLoading={paymentTypeLoading}
          projects={projects}
          projectsLoading={projectsLoading}
          projectSelector={projectSelector}
          setProjectSelector={setProjectSelector}
          methodpaySelector={methodpaySelector}
          setMethodpaySelector={setMethodpaySelector}
          isNew={isNew}
        />

      </section>


      <BillingTable
        t={t}
        content={content}
        handleAdd={handleAdd}
        handleDelete={deleteItem}
        updateItemQty={updateItemQty}
        clientId={invoiceData.ClientId}

      />

      <section className="grid grid-cols-1 md:grid-cols-2 mt-2" dir="rtl">
        <Card className="md:col-span-2 md:col-end-2 md:w-[50%] xs:w-full" isBlurred>
          <CardHeader className="flex justify-between px-4">

            <h4 className="text-xl font-medium leading-tight">{t("total")}</h4>
          </CardHeader>

          <CardBody className="justify-start gap-4 md:col-end-2">
            {/* <div className="grid grid-cols-2" dir="ltr">
              <label>{t("credit")}</label>
              <div className="flex justify-end">
              <Checkbox onValueChange={(e) => {
                setInvoiceData({
                  ...invoiceData,
                  credit: e
                })
              }} isSelected={invoiceData?.credit} >
              
              </Checkbox>
              </div>
            </div> */}
            {/* <div className="grid grid-cols-2" dir="ltr">
              <label>{t("Con Impuestos")}</label>
              <Checkbox isSelected={isItbis} onValueChange={setIsItbis}>

              </Checkbox>
            </div> */}

            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("sub_total")}</label>
              <Input readOnly value={invoiceData.subTotal} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>

            {/* <div className="flex" dir="ltr">
              <label>{t("Descuento por porcentage ?")}</label>
              <Checkbox isSelected={discountWithPorcent} onValueChange={setDiscountWithPorcent}>

              </Checkbox>
            </div> */}
            <div className="grid grid-cols-2" dir="ltr">
              <label className="col-span-1">{t("total_discount")}</label>
              <Input
                dir="rtl"
                max={100}
                type="number"
                defaultValue={""}
                disabled={invoiceData.clientData?.discount_by_box}
                variant="bordered"
                value={discount + ""}
                labelPlacement="outside"
                onChange={({ target: { value } }) => setDiscount(value === "" ? 0 : parseFloat(value))}
              />
            </div>
            {/* <div className="grid grid-cols-2" dir="ltr">
              <label>{t("taxes")}</label>
              <Input readOnly value={invoiceData.iTbis} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div> */}
            {/* <div className="flex" dir="ltr">
              <label>{t("Calcular el 10% del 18%")}</label>
              <Checkbox isSelected={isItbisConstruction} onValueChange={setIsItbisConstruction}>

              </Checkbox>
            </div> */}
            {/* <div className="grid grid-cols-1" dir="ltr">
              <Input readOnly value={invoiceData.iTbisConstruction} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div> */}
            {/* <div className="grid grid-cols-1" dir="ltr">
              <Input readOnly value={invoiceData.iTbisConstruction} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div> */}


            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("total_to_pay")}</label>
              <Input readOnly value={invoiceData.total} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>
          </CardBody>
        </Card>
      </section>
    </section>
    <Modal
      size={'xs'}
      isOpen={isOpen}
      onClose={onClose}
    >
      <ModalContent>
        {(onClose) => (
          <>
            <ModalHeader className="flex flex-col gap-1">Alerta</ModalHeader>
            <ModalBody>
              <p>
                Esta accion es definitiva, desea eliminar la factura
              </p>

            </ModalBody>
            <ModalFooter>
              <Button color="danger" variant="light" onPress={onClose}>
                {t("Cancelar")}
              </Button>
              <Button color="primary" onPress={deleteInvoice}>
                {t("Aceptar")}
              </Button>
            </ModalFooter>
          </>
        )}
      </ModalContent>
    </Modal>
  </>
  );
}
