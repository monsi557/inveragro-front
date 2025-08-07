import { IsEditButton, Input, Textarea, DetailsDOPServicesTable, DetailsUSDServicesTable } from "@/components";
import { Card, CardBody, Select, SelectItem, Tab, Tabs } from "@heroui/react";
import { createService, getServiceById, updateService } from "@/api/services";
import { getCurrencyOptionsSelector, getPoolSelector, getServiceStatusSelector } from "@/api/selector";
import { type ReactNode, useRef, useState, useEffect } from "react";
import { ServiceFormSchema, ServiceFormType } from "@/configs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActualContextID, useLang } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();

  const {
    data: serviceStatus,
    isLoading: serviceStatusLoad,
    isFetching: serviceStatusFetch,
  } = useQuery({ queryKey: ["Service-Status-Selector"], queryFn: getServiceStatusSelector });

  const {
    data: pool,
    isLoading: poolStatusLoad,
    isFetching: poolStatusFetch,
  } = useQuery({ queryKey: ["Pool-Selector"], queryFn: getPoolSelector });

  const { data, isFetching } = useQuery({
    queryFn: () => getServiceById(id),
    queryKey: [`Action-Status-Page-${id}`],
  });

  const { data: currencyOptions, isLoading: currencyOptionsLoading } = useQuery({
    queryKey: ["select-currencyOptions"],
    queryFn: getCurrencyOptionsSelector,
  });
console.log("test")
  // State
  const [status, setStatus] = useState(1);
  const [poolValue, setPoolValue] = useState(1);
  const [currency, setCurrency] = useState(1);
  const [editMode, setEditMode] = useState(isNew);
  const [isLoading, setIsLoading] = useState(isFetching);

  // Ref's
  const formRef = useRef<HTMLFormElement>(null);

  // Form Hook
  const { register, control, formState, handleSubmit, setValue } = useForm<ServiceFormType>({
    resolver: zodResolver(ServiceFormSchema),
    defaultValues: {
      id: 0,
      cost: 0,
      price: 0,
      name: "",
      description: "",
    },
  });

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

  function handleEditAction(data: ServiceFormType) {
    if (!editMode) {
      setEditMode((old) => !old);
      return;
    }

    if ((data.cost ?? 0) >= (data.price ?? 0)) {
      toast.error(t("pclc"));
      return;
    }

    if (isNew) {
      toast.promise(createService(data), {
        loading: t("loading"),
        error: () => {
          setIsLoading(() => false);
          return t("err_cre_serv");
        },
        success: () => {
          nav("/Services/List", {  });
          return t("dn_cre_serv");
        },
      });
    } else {
      toast.promise(updateService(data), {
        loading: t("loading"),
        error: () => {
          setIsLoading(() => false);
          return t("err_upt_serv");
        },
        success: () => {
          nav("/Services/List", {  });
          return t("dn_upt_serv");
        },
      });
    }
  }

  useEffect(() => {
    if (data && !isFetching) {
      setValue("name", data.name ?? "");
      setValue("cost", data.cost ? data.cost : 0);
      setValue("price", data.price ? data.price : 0);
      setValue("description", data.description ?? "");
      setValue("status_id", data.status_id ? data.status_id + "" : "4");
      setValue("id", id ? id : 0)
      setValue("Pool_id", data.Pool_id ? data.Pool_id: "1");
      setValue("currency_type_id", data?.currency_type_id ? String(data?.currency_type_id) : "1")
      setCurrency(data.currency_type_id ? Number(data.currency_type_id) : 1)
      setPoolValue(data.Pool_id ? Number(data.Pool_id) : 1)
      setStatus(data.status_id ? Number(data.status_id) : 1)
    }
    setIsLoading((_) => false);
  }, [data, isFetching]);

  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-6">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} : </p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <IsEditButton t={t} is={editMode} pressAction={editMode ? legalSave : macroClick} isLoading={isLoading} />
      </section>

      {/* Single Data */}
      <section className="mt-2 mb-4">
        <Card isBlurred className="">
          <CardBody className="grid grid-cols-1">
            <p>{t("serv_data")}</p>
            <form
              ref={formRef}
              onSubmit={handleSubmit(handleEditAction)}
              className="grid gap-4 mt-4 md:grid-cols-2 sm:grid-cols-1"
            >
              <div className="grid grid-cols-3 gap-4">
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
                  defaultValue={isNew ? "" : " "}
                  errorMessage={formState.errors.name?.message}
                />
                <Input
                  size="lg"
                  name="cost"
                  radius="md"
                  type="number"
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
                  errorMessage={formState.errors.cost?.message?.toString()}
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
                  errorMessage={formState.errors.price?.message?.toString()}
                />

                <div className="grid grid-cols-2 col-span-3 gap-2">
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
                    selectedKeys={[(status ?? 0).toString()]}
                    errorMessage={formState.errors.status_id?.message}
                    isLoading={serviceStatusLoad || serviceStatusFetch}
                    {...register("status_id", { onChange: ({ target: { value: v } }) => setStatus(+v) })}
                  >
                    {(item) => (
                      <SelectItem key={item.id} textValue={item?.id ? String(item.id) : ""}>
                        {item.name}
                      </SelectItem>
                    )}
                  </Select>

                  <Select
                    size="lg"
                    radius="md"
                    variant="bordered"
                    items={pool ?? []}
                    disabled={!editMode}
                    isRequired={editMode}
                    isDisabled={!editMode}
                    labelPlacement="outside"
                    label={t("responsible_area")}
                    aria-label="pool_service_form"
                    selectedKeys={[(poolValue ?? 0).toString()]}
                    isLoading={poolStatusFetch || poolStatusLoad}
                    errorMessage={formState.errors.Pool_id?.message}
                    {...register("Pool_id", { onChange: ({ target: { value: v } }) => setPoolValue(+v) })}
                  >
                    {(item) => (
                      <SelectItem key={item.id} textValue={item?.id ? String(item.id) : ""}>
                        {item.name}
                      </SelectItem>
                    )}
                  </Select>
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
                    selectedKeys={[(currency ?? 1).toString()]}
                    errorMessage={formState.errors.currency_type_id?.message}
                    isLoading={currencyOptionsLoading}
                    {...register("currency_type_id", { onChange: ({ target: { value: v } }) => setCurrency(+v) })}
                  >
                    {(item) => (
                      <SelectItem key={item.id} textValue={item?.id ? String(item.id) : ""}>
                        {t(item.name)}
                      </SelectItem>
                    )}
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-1">
                <Textarea
                  size="lg"
                  radius="md"
                  minRows={5}
                  maxLength={254}
                  control={control}
                  label={t("desc")}
                  variant="bordered"
                  disabled={!editMode}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  {...register("description")}
                  aria-label="description_product_form"
                />
              </div>
            </form>
          </CardBody>
        </Card>
      </section>

      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="DOP" title={t("DOP")}>
          <DetailsDOPServicesTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
        <Tab key="USD" title={t("USD")}>
          <DetailsUSDServicesTable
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
