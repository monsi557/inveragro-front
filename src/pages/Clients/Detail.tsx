import {
  IsEditButton, Input, DetailsDOPClientsTable,
  //DetailsUSDClientsTable, 
  DetailsClientInventoryTable
} from "@/components";
import { Input as NextuiInput, Autocomplete, AutocompleteItem, Button, Card, CardBody, CardHeader, Select, SelectItem, Tab, Tabs, Checkbox } from "@nextui-org/react";
import { addInventory, createClient, deleteInventory, getClient, getClientInventory, updateClient, updateInventory } from "@/api/clients";
import { ClientFormSchema, type ClientFormType } from "@/configs";
import { type ReactNode, useState, useRef, useEffect } from "react";
import {
  getBillingTypeSelector,
  getClientOptionsSelector, getInventory,
  getPaymentTypeSelector,
  getSelectorClientStatus,
  getSelectorCompanyList,
} from "@/api/selector";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActualContextID, useLang } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { Trash, PencilLine, PlusCircle, ArrowsClockwise } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";


export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks
  const { data: clientStatus, isLoading: clientStatusLoading } = useQuery({
    queryKey: ["select-client-status"],
    queryFn: getSelectorClientStatus,
  });

  const { data: companyList, isLoading: companyListLoading } = useQuery({
    queryKey: ["select-company-list"],
    queryFn: getSelectorCompanyList,
  });

  const { data: clientOptions, isLoading: clientOptionsLoading } = useQuery({
    queryKey: ["select-client-options"],
    queryFn: getClientOptionsSelector,
  });

  const { data: inventory, isLoading: inventoryLoading } = useQuery({
    queryKey: [`Client-Inventory`],
    queryFn: () => getInventory(),
  })

  const { data: clinetInventory, isLoading: clientInventoryLoading, isFetching } = useQuery({
    queryKey: [`Client-Inventory-${id}`],
    queryFn: () => getClientInventory(id),
  })

  const { data: paymentType, isLoading: paymentTypeLoading } = useQuery({
    queryKey: ["select-paymentType"],
    queryFn: getPaymentTypeSelector,
  });

  const { data: billingType, isLoading: billingTypeLoading } = useQuery({
    queryKey: ["select-billingType"],
    queryFn: getBillingTypeSelector,
  });

  const { data, isLoading } = useQuery({
    queryKey: [`Client-Profile-${id}`],
    queryFn: () => getClient(id),
  });


  // Form Hook
  const { register, formState, handleSubmit, control, reset, setValue } = useForm<ClientFormType>({
    resolver: zodResolver(ClientFormSchema),
    defaultValues: {
      id: 0,
      name: "",
      email: "",
      address: "",
      document: "",
      phone_number: "",
      contact_name: "",
      contact_email: "",
      contact_phone: "",
      status_type_id: "1",
      document_type_id: "1",
      client_type_id: "1",
      payment_type_id: "1",
      method_type_id: "1",
      billing_type_id: "1",
      companyId: "1",
      discount_by_box: false,
      discount: 0


    },
  });

  // Form Ref
  const formRef = useRef<HTMLFormElement>(null);

  // State
  const [editMode, setEditMode] = useState(isNew);
  const [selectedValue, setSelectedValue] = useState("1");
  const [methodpaySelector, setMethodpaySelector] = useState("1");
  const [paymentTypeSelector, setPaymentTypeSelector] = useState("1");
  const [companySelector, setCompanySelector] = useState(null);
  const [billTypeSelector, setBillTypeSelector] = useState("1");
  const [clientTypeId, setClientTypeId] = useState<any>(undefined)
  const [productValue, setProductValue] = useState<any>("");
  const [producPrice, setProductPrice] = useState("");
  const [discountByBox, setDiscountByBox] = useState(false);
  const [edit, setEdit] = useState(false);
  const [deleteItem, setDeleteItem] = useState(undefined)

  // Functions

  function onRowAction(id: Set<any>) {
    const idItem = (id.values().next().value)
    setDeleteItem(idItem)
  }

  function handleManifest(data: ClientFormType) {

    data.discount_by_box = discountByBox
    if (isNew) {
      toast.promise(createClient(data), {
        loading: t("loading"),
        success: (response) => {
          nav("/Clients/List", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
        error: (e) => {
          console.log(e.message)
          return t("dn_crtd_emp");
        },
      });
    } else {
      data.id = id
      toast.promise(updateClient({ ...data }), {
        loading: t("loading"),
        error: t("dn_up_cli"),
        success: (response) => {
          nav("/Clients/List", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    }
  }

  function handledeleteItem(id: any) {

    toast.promise(deleteInventory(id), {
      loading: t("loading"),
      success: (response) => {
        return response ? response.message : "Ok";
      },
      error: t("dn_del_cli"),
    });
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
    setSelectedValue("");
  }

  function addNewProduct() {
    if (edit) {
      toast.promise(updateInventory({ client: id, product: productValue, price: producPrice }), {
        loading: t("loading"),
        success: (response) => {
          setProductValue("");
          setProductPrice("");
          return response ? response.message : "Ok";
        },
        error: t("error_update_product"),
      });
      return
    }

    if (!productValue || !producPrice) {
      toast.error(t("complete_the_form"));
      return
    }

    toast.promise(addInventory({ client: id, product: productValue, price: producPrice }), {
      loading: t("loading"),
      success: (response) => {
        setProductValue("");
        setProductPrice("");
        return response ? response.message : "Ok";
      },
      error: t("error_adding_product"),
    });
  }

  useEffect(() => {
    if (data && !isLoading) {
      const selectedStatus = data.Status ? data.Status.id + "" : "1";
      setValue("id", data.id);
      setValue("name", data.name ?? "");
      setValue("email", data.email ?? "");
      setValue("address", data.address ?? "");
      setValue("document", data.document ?? "");
      setValue("status_type_id", selectedStatus);
      setValue("phone_number", data.phone_number ?? "");
      setValue("contact_name", data.contact_name ?? "");
      setValue("contact_phone", data.contact_phone ?? "");
      setValue("contact_email", data.contact_email ?? "");
      setValue("document_type_id", data.Document_Type ? data.Document_Type.id + "" : "1");
      setValue("method_type_id", data.method_type_id + "")
      setValue("billing_type_id", data.billing_type_id + "")
      setValue("payment_type_id", data.payment_type_id + "")
      setValue("discount", data.discount)

      setClientTypeId(data.client_type_id)
      setSelectedValue(() => selectedStatus);
      setMethodpaySelector(data.method_type_id + "")
      setPaymentTypeSelector(data.payment_type_id + "")
      setBillTypeSelector(data.billing_type_id + "")
      setDiscountByBox(data.discount_by_box || false)
      setCompanySelector(data.companyId ? data.companyId.toString() : null as any) // Casting to any to handle type error
    }
  }, [data]);

  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-4">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} : </p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <IsEditButton t={t} is={editMode} pressAction={editMode ? legalSave : macroClick} />
      </section>

      <Card isBlurred className="">
        <CardBody>
          <div className="flex justify-between w-full gap-4">
            <p className="mb-2 text-xl">{t("clie_data")}</p>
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
          </div>
          <form
            ref={formRef}
            onSubmit={handleSubmit(handleManifest)}
            className="grid grid-cols-1 gap-4 pt-2 pb-2 md:grid-cols-4"
          >
            <Input
              size="lg"
              type="text"
              radius="md"
              name="name"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              label={t("client_name")}
              labelPlacement="outside"
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
              errorMessage={formState.errors.name?.message}
            />

            <Input
              size="lg"
              radius="md"
              type="email"
              name="email"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("client_email")}
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
            //   errorMessage={formState.errors.email?.message}
            />

            {/* <Input
              size="lg"
              type="text"
              radius="md"
              name="document"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              label={t("client_doc")}
              labelPlacement="outside"
              aria-label="document_user_form"
              defaultValue={editMode ? "" : " "}
              errorMessage={formState.errors.document?.message || formState.errors.document_type_id?.message}
              endContent={
                <>
                  <label className="sr-only" htmlFor="doc_id_type">
                    Document Id Type
                  </label>
                  <select
                    id="doc_id_type"
                    disabled={!editMode}
                    required={!editMode}
                    aria-readonly={editMode}
                    {...register("document_type_id")}
                    className="border-0 rounded-md outline-none bg-background text-small"
                  >
                    <option key={1} value={1}>
                      CED
                    </option>
                    <option key={2} value={2}>
                      PASS
                    </option>
                    <option key={3} value={3}>
                      RNC
                    </option>
                  </select>
                </>
              }
            /> */}
            <Select
              size="lg"
              radius="md"
              variant="bordered"
              label={t("company")}
              disabled={!editMode}
              //  isRequired={editMode}
              //   isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              items={companyList ?? []}
              isLoading={companyListLoading}
              // errorMessage={formState.errors.payment_type_id?.message}
              selectedKeys={isLoading || companySelector === "" ? [] : [companySelector + ""]}
              {...register("companyId", {
                onChange: ({ target: { value } }) => {
                  setCompanySelector(value);
                  return value;
                },
              })}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select>

            <Input
              size="lg"
              type="tel"
              radius="md"
              maxLength={20}
              control={control}
              variant="bordered"
              name="phone_number"
              disabled={!editMode}
              //  isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("phone_number")}
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
            // pattern="[0-1]{1}-[0-9]{3}-[0-9]{3}-[0-9]{4}"
            //  errorMessage={formState.errors.phone_number?.message}
            />

            <Input
              size="lg"
              type="text"
              radius="md"
              control={control}
              variant="bordered"
              name="contact_name"
              disabled={!editMode}
              //  isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("contact_name")}
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
            // errorMessage={formState.errors.contact_name?.message}
            />

            <Input
              size="lg"
              radius="md"
              type="email"
              control={control}
              variant="bordered"
              name="contact_email"
              disabled={!editMode}
              //   isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("contact_email")}
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
            //   errorMessage={formState.errors.contact_email?.message}
            />

            <Input
              size="lg"
              type="text"
              radius="md"
              control={control}
              variant="bordered"
              name="contact_phone"
              disabled={!editMode}
              //  isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("contact_phone")}
              defaultValue={editMode ? "" : " "}
              aria-label="contact_phone_user_form"
              errorMessage={formState.errors.contact_phone?.message}
            />

            <Select
              size="lg"
              radius="md"
              variant="bordered"
              label={t("client_type")}
              disabled={!editMode}
              isRequired={editMode}
              isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              items={clientOptions ?? []}
              isLoading={clientOptionsLoading}
              errorMessage={formState.errors.client_type_id?.message}
              //selectedKeys={}
              selectedKeys={isLoading || clientTypeId === "" ? [] : [clientTypeId + ""]}
              // onChange={({ target: { value } }) => {
              //   setValue("client_type_id", value)
              // }}

              {...register("client_type_id", {
                onChange: ({ target: { value } }) => {
                  setClientTypeId(value);
                  return value;
                },
              })}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select>

            <Select
              size="lg"
              radius="md"
              variant="bordered"
              label={t("status")}
              disabled={!editMode}
              isRequired={editMode}
              isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              items={clientStatus ?? []}
              isLoading={clientStatusLoading}
              errorMessage={formState.errors.status_type_id?.message}
              selectedKeys={isLoading || selectedValue === "" ? [] : [selectedValue + ""]}
              {...register("status_type_id", {
                onChange: ({ target: { value } }) => {
                  setSelectedValue(value);
                  return value;
                },
              })}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select>
            <Select
              size="lg"
              radius="md"
              variant="bordered"
              label={t("method_pay")}
              //    disabled={!editMode}
              //   isRequired={editMode}
              // isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              //  items={clientStatus ?? []}
              isLoading={clientStatusLoading}
              // errorMessage={formState.errors.method_type_id?.message}
              selectedKeys={isLoading || methodpaySelector === "" ? [] : [methodpaySelector + ""]}
              {...register("method_type_id", {
                onChange: ({ target: { value } }) => {
                  setMethodpaySelector(value);
                  return value;
                },
              })}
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


            <Select
              size="lg"
              radius="md"
              variant="bordered"
              label={t("billing_type")}
              disabled={!editMode}
              //  isRequired={editMode}
              //  isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              items={billingType ?? []}
              isLoading={billingTypeLoading}
              // errorMessage={formState.errors.payment_type_id?.message}
              selectedKeys={isLoading || billTypeSelector === "" ? [] : [billTypeSelector + ""]}
              {...register("billing_type_id", {
                onChange: ({ target: { value } }) => {
                  setBillTypeSelector(value);
                  return value;
                },
              })}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select>
            <Select
              size="lg"
              radius="md"
              variant="bordered"
              label={t("sell_type")}
              disabled={!editMode}
              //  isRequired={editMode}
              //   isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              items={paymentType ?? []}
              isLoading={paymentTypeLoading}
              // errorMessage={formState.errors.payment_type_id?.message}
              selectedKeys={isLoading || paymentTypeSelector === "" ? [] : [paymentTypeSelector + ""]}
              {...register("payment_type_id", {
                onChange: ({ target: { value } }) => {
                  setPaymentTypeSelector(value);
                  return value;
                },
              })}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select>
            <div>
              <label>{t("Descuento por caja ? ")}</label>
              <Checkbox isSelected={discountByBox} onValueChange={setDiscountByBox}>

              </Checkbox>

              {!discountByBox ?
                <Input
                  size="lg"
                  radius="md"
                  type="number"
                  control={control}
                  variant="bordered"
                  name="discount"
                  disabled={!editMode}
                  //   isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  label={t("discount")}
                  aria-label="discount_form"
                  defaultValue={editMode ? "" : " "}
                //   errorMessage={formState.errors.contact_email?.message}
                /> : ""
              }

            </div>




            {/* <Select
              isRequired
              variant="bordered"
              label={t("method_pay")}
              onChange={({ target: { value } }) => { setMethodpaySelector(value) }}
              labelPlacement="outside"
              errorMessage={errors?.method_type_id}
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

            </Select> */}


            <Input
              size="lg"
              type="text"
              radius="md"
              name="address"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("comp_address")}
              className="md:col-span-4"
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
              errorMessage={formState.errors.address?.message}
            />
          </form>
        </CardBody>
      </Card>
      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        {!isNew ?
          <Tab key={t("inventory")} title={t("inventory")} >
            <div className="flex gap-4">

              <Card isBlurred className="p-2 basis-3/4">
                <CardHeader className="flex justify-between">
                  <p className="mb-2 text-xl">{t("clie_inve_data")}</p>
                  <div className="flex gap-2 justify-center mb-2">
                    <button onClick={() => nav(0)} className="flex items-center gap-2  rounded  p-2"><ArrowsClockwise size={20} /></button>
                    {deleteItem ?

                      <button onClick={() => handledeleteItem(deleteItem)} className="flex items-center gap-2 bg-[#df1b1b] rounded  text-white p-2"><Trash size={20} />Eliminar articulo</button>

                      : ""
                    }
                  </div>

                </CardHeader>
                <DetailsClientInventoryTable nav={nav} t={t} data={clinetInventory?.data} loading={clientInventoryLoading} isFetching={isFetching} onRowAction={onRowAction} />
              </Card>
              <Card isBlurred className="p-2 basis-1/4 max-h-[330px]">
                <CardHeader>
                  <div className="flex gap-2 justify-center mb-2">
                    <p className="text-xl">{edit ? t("edit_product") : t("add_products")}</p>
                    {!edit ?
                      <button onClick={() => setEdit(true)}><PencilLine size={20} /></button>
                      :
                      <button onClick={() => setEdit(false)}><PlusCircle size={20} /></button>

                    }
                  </div>
                </CardHeader>
                <div className="flex w-full mt-2">
                  <Autocomplete
                    label={t("select_product")}
                    labelPlacement="outside"
                    variant="bordered"
                    defaultItems={inventory ?? []}
                    placeholder={t("search")}
                    className="max-w-xs"
                    isLoading={inventoryLoading}
                    selectedKey={productValue ? productValue : ""}
                    onSelectionChange={(key: any) => {

                      if (edit) {
                        setEdit(false)
                      }
                      if (key !== null) {
                        setProductValue(key);
                      }
                    }}
                  >
                    {// @ts-ignore
                      (item) => {
                        // @ts-ignore
                        return <AutocompleteItem key={item?.id}>{item?.name}</AutocompleteItem>
                      }}
                  </Autocomplete>
                  {/* <p className="text-default-500 text-small">Selected: {productValue}</p> */}
                </div>
                <br />
                <NextuiInput
                  label={t("sell_price")}
                  variant="bordered"
                  className="mt-2"
                  type="number"
                  labelPlacement="outside"
                  placeholder="Enter the price of the product"
                  value={producPrice}
                  onValueChange={setProductPrice}
                /><br />
                <Button className="mt-3 w-full" color={edit ? "warning" : "primary"} onClick={addNewProduct}>
                  {edit ? t("edit_product") : t("add_product")}
                </Button>
              </Card>
            </div>
          </Tab> : ""}
        <Tab key={t("invoices")} title={t("invoices")}>

          <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
            <Tab key="DOP" title={t("DOP")}>
              <DetailsDOPClientsTable
                t={t}
                id={id}
                nav={nav}
                changeLang={changeLang}
                isDisabled={editMode || isLoading || isNew}
              />
            </Tab>
            {/* <Tab key="USD" title={t("USD")}>
              <DetailsUSDClientsTable
                t={t}
                id={id}
                nav={nav}
                changeLang={changeLang}
                isDisabled={editMode || isLoading || isNew}
              />
            </Tab> */}
          </Tabs>
        </Tab>
      </Tabs>
    </section>
  );
}
