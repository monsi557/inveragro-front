import { DetailsDOPProductsTable, DetailsUSDProductsTable, Input, IsEditButton, Textarea } from "@/components";
import { createInventory, getUniqueInventory, updateInventory } from "@/api/inventory";
import { Card, CardBody, Select, SelectItem, Tab, Tabs } from "@nextui-org/react";
import { type InventoryFormType, InventoryFormSchema } from "@/configs";
import { type ReactNode, useRef, useState, useEffect } from "react";
import { getCurrencyOptionsSelector, getItemStatusSelector } from "@/api/selector";
import { useActualContextID, useLang } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryFn: () => getUniqueInventory(id),
    queryKey: [`Inventory-Profile-details`, id],
  });

  const { data: currencyOptions, isLoading: currencyOptionsLoading } = useQuery({
    queryKey: ["select-currencyOptions"],
    queryFn: getCurrencyOptionsSelector,
  });


  const {
    data: serviceStatus,
    isLoading: serviceStatusLoad,
    isFetching: serviceStatusFetch,
  } = useQuery({ queryKey: ["Item-Status-Selector"], queryFn: getItemStatusSelector });

  // Internal State
  const [status, setStatus] = useState(1);
  const [currency, setCurrency] = useState(1);
  const [editMode, setEditMode] = useState(isNew);
  const [isLoading, setIsLoading] = useState(isFetching);

  // Ref's
  const formRef = useRef<HTMLFormElement>(null);

  // Form Hook
  const { register, formState, control, handleSubmit, setValue } = useForm<InventoryFormType>({
    resolver: zodResolver(InventoryFormSchema),
    defaultValues: {
      id: 0,
      SKU: "",
      name: "",
      cost: "",
      price: "",
      quantity: "",
      status_id: "1",
      description: "",
      quantity_alert: "",
      currency_type_id: "1",
      quantity_box: ""
    },
  });

  // Functions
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

  function handleManifest(data: InventoryFormType) {
    if (parseFloat(data.cost ?? 0) >= parseFloat(data.price ?? 0)) {
      toast.error(t("pclc"));
      return;
    }

    if (isNew) {
      toast.promise(createInventory(data), {
        loading: t("loading"),
        error: t("dn_cr_inve"),
        success: (_response) => {
          nav("/Inventory/List", { unstable_viewTransition: true });
          return "Ok";
        },
      });
    } else {
      toast.promise(updateInventory(data), {
        loading: t("loading"),
        error: t("dn_up_inve"),
        success: (_response) => {
          nav("/Inventory/List", { unstable_viewTransition: true });
          return "Ok";
        },
      });
    }
  }

  // Effect
  useEffect(() => {
    if (data && !isFetching) {

      setValue("id", id);
      setValue("name", data.name ?? " ");
      setValue("SKU", data.SKU ?? " ");
      setValue("quantity", data.quantity + "" ?? "");
      setValue("description", data.description ?? "");
      setValue("cost", data.cost ? data.cost + "" : "0");
      setValue("price", data.price ? data.price + "" : "0");
      setValue("quantity_alert", data.quantity_alert + "" ?? "");
      setValue("status_id", data.status_id ? data.status_id + "" : "1");
      setValue("quantity_box", data.quantity_box + "" ?? "");
      setValue("currency_type_id", data.currency_type_id ? String(data.currency_type_id) : "1")
      setCurrency(data.currency_type_id ? Number(data.currency_type_id) : 1)
    }
    setIsLoading((_) => false);
  }, [data, isFetching]);

  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-6">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} :</p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <IsEditButton t={t} is={editMode} pressAction={editMode ? legalSave : macroClick} isLoading={isLoading} />
      </section>
      {/* Single Data */}
      <section className="mt-2 mb-4">
        <Card isBlurred className="">
          <CardBody className="grid grid-cols-1">
            <p>{t("inve_data")}</p>
            <form
              ref={formRef}
              onSubmit={handleSubmit(handleManifest)}
              className="grid gap-4 mt-4  sm:grid-cols-1"
            >
              <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-4">
                <Input
                  size="lg"
                  type="text"
                  radius="md"
                  name="name"
                  control={control}
                  label={t("name")}
                  variant="bordered"
                  disabled={!editMode}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  aria-label="name_services_form"
                  defaultValue={isNew ? " " : " "}
                  errorMessage={formState.errors.name?.message}
                />

                <Input
                  size="lg"
                  name="cost"
                  radius="md"
                  onlyNumbers
                  control={control}
                  label={t("cost")}
                  variant="bordered"
                  disabled={!editMode}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  aria-label="cost_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.cost?.message}
                />

                <Input
                  size="lg"
                  radius="md"
                  name="price"
                  type="number"
                  control={control}
                  variant="bordered"
                  label={t("price")}
                  disabled={!editMode}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  className="remove-arrow"
                  labelPlacement="outside"
                  aria-label="price_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.price?.message}
                />

                <Input
                  size="lg"
                  radius="md"
                  type="number"
                  name="quantity"
                  control={control}
                  variant="bordered"
                  disabled={!editMode}
                  label={t("quantity")}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  className="remove-arrow"
                  labelPlacement="outside"
                  aria-label="price_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.quantity?.message}
                />

                <Input
                  size="lg"
                  radius="md"
                  type="number"
                  control={control}
                  variant="bordered"
                  disabled={!editMode}
                  name="quantity_alert"
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  className="remove-arrow"
                  labelPlacement="outside"
                  label={t("quantity_alert")}
                  aria-label="price_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.quantity_alert?.message}
                />

                <Input
                  size="lg"
                  radius="md"
                  type="number"
                  control={control}
                  variant="bordered"
                  disabled={!editMode}
                  name="quantity_box"
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  className="remove-arrow"
                  labelPlacement="outside"
                  label={t("quantity_box")}
                  aria-label="price_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.quantity_box?.message}
                />

                <Select
                  size="lg"
                  radius="md"
                  variant="bordered"
                  label={t("status")}
                  disabled={!editMode}
                  isDisabled={!editMode}
                  isRequired={editMode}
                  labelPlacement="outside"
                  items={serviceStatus ?? []}
                  aria-label="status_service_form"
                  className="col-span-1"
                  selectedKeys={[(status ?? 0).toString()]}
                  errorMessage={formState.errors.status_id?.message}
                  isLoading={serviceStatusLoad || serviceStatusFetch}
                  {...register("status_id", { onChange: ({ target: { value: v } }) => setStatus(+v) })}
                >
                  {(item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {t(item.name)}
                    </SelectItem>
                  )}
                </Select>

                <Input
                  size="lg"
                  name="SKU"
                  radius="md"
                  type="text"
                  label={t("SKU")}
                  labelPlacement="outside"
                  control={control}
                  variant="bordered"
                  disabled={!editMode}

                  isReadOnly={!editMode}
                  className="col-span-1"
                  aria-label="SKU_Inventory_form"
                  defaultValue={isNew ? " " : " "}
                  errorMessage={formState.errors.SKU?.message}
                />
                <Select
                  size="lg"
                  radius="md"
                  variant="bordered"
                  label={t("select_currency")}
                  disabled={!editMode}
                  isDisabled={!editMode}
                  isRequired={editMode}
                  labelPlacement="outside"
                  items={currencyOptions ?? []}
                  aria-label="currency_service_form"
                  className="col-span-1"
                  selectedKeys={[(currency ?? 0).toString()]}
                  errorMessage={formState.errors.currency_type_id?.message}
                  isLoading={currencyOptionsLoading}
                  {...register("currency_type_id", { onChange: ({ target: { value: v } }) => setCurrency(+v) })}
                >
                  {(item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {t(item.name)}
                    </SelectItem>
                  )}
                </Select>
              </div>

              <Textarea
                size="lg"
                radius="md"
                minRows={5}
                maxLength={254}
                control={control}
                label={t("desc")}
                name="description"
                variant="bordered"
                disabled={!editMode}
                isRequired={editMode}
                isReadOnly={!editMode}
                labelPlacement="outside"
                className="grid grid-cols-1"
                aria-label="description_product_form"
              /// errorMessage={formState.errors.description?.message}
              />

            </form>
          </CardBody>
        </Card>
      </section>
      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="DOP" title={t("DOP")}>
          <DetailsDOPProductsTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
        <Tab key="USD" title={t("USD")}>
          <DetailsUSDProductsTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
      </Tabs>
    </section>
  );
}
