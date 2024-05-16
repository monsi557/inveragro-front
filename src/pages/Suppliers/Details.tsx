import { IsEditButton, Input, DetailsDOPSuppliersTable, DetailsUSDSuppliersTable } from "@/components";
import { Button, Card, CardBody, Select, SelectItem, Tab, Tabs } from "@nextui-org/react";
import { createSupplier, getSupplier, updateSupplier } from "@/api/suppliers";
import { SupplierFormSchema, type SupplierFormType } from "@/configs";
import { type ReactNode, useState, useRef, useEffect } from "react";
import { getSelectorClientStatus, getSelectorClientType } from "@/api/selector";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActualContextID, useLang } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { Trash } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();
  const [suppliertype, setSuppliertype] = useState("1")

  // Queryed Hooks

  const { data: supplierTypes, isLoading: supplierTypesLoading } = useQuery({
    queryKey: ["select-client-types"],
    queryFn: getSelectorClientType,
  });

  const { data: clientStatus, isLoading: clientStatusLoading } = useQuery({
    queryKey: ["select-suppliers-status"],
    queryFn: getSelectorClientStatus,
  });

  const { data, isLoading } = useQuery({
    queryKey: [`Supplier-Profile-${id}`],
    queryFn: () => getSupplier(id),
  });

  // Form Hook
  const { register, formState, handleSubmit, control, reset, setValue } = useForm<SupplierFormType>({
    resolver: zodResolver(SupplierFormSchema),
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
      supplier_type_id:"1"
    },
  });

  // Form Ref
  const formRef = useRef<HTMLFormElement>(null);

  // State
  const [editMode, setEditMode] = useState(isNew);
  const [selectedValue, setSelectedValue] = useState("1");

  // Functions
  function handleManifest(data: SupplierFormType) {
    if (isNew) {
      toast.promise(createSupplier(data), {
        loading: t("loading"),
        error: (error) => {
          if (error?.message) {
            return error.message

          } else {
            return t("error_per")
          }

        },
        success: (response) => {
          nav("/Suppliers/List", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    } else {
      toast.promise(updateSupplier({ ...data }), {
        loading: t("loading"),
        error: (error) => {
          if (error?.message) {
            return error.message

          } else {
            return t("error_per")
          }

        },
        success: (response) => {
          nav("/Suppliers/List", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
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
    setSelectedValue("");
  }

  useEffect(() => {
    if (data && !isLoading) {
      const selectedStatus = data.Status ? data.Status.id + "" : "1";
      console.log(data)
      setValue("id", id);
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
      setValue("supplier_type_id", String(data.supplier_type_id))
      setSuppliertype(String(data.supplier_type_id))
      setSelectedValue(() => selectedStatus);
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
            <p className="mb-2 text-xl">{t("supl_data")}</p>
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
              label={t("supli_name")}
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

              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("supli_email")}
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
            // errorMessage={formState.errors.email?.message}
            />

            <Input
              size="lg"
              type="text"
              radius="md"
              name="document"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              label={t("supli_doc")}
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
            />

            <Input
              size="lg"
              type="tel"
              radius="md"
              maxLength={10}
              control={control}
              variant="bordered"
              name="phone_number"
              disabled={!editMode}

              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("phone_number")}
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
             // pattern="[0-1]{1}-[0-9]{3}-[0-9]{3}-[0-9]{4}"
            //errorMessage={formState.errors.phone_number?.message}
            />

            <Input
              size="lg"
              type="text"
              radius="md"
              control={control}
              variant="bordered"
              name="contact_name"
              disabled={!editMode}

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

              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("contact_email")}
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
            // errorMessage={formState.errors.contact_email?.message}
            />

            <Input
              size="lg"
              type="text"
              radius="md"
              control={control}
              variant="bordered"
              name="contact_phone"
              disabled={!editMode}

              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("contact_phone")}
              defaultValue={editMode ? "" : " "}
              aria-label="contact_phone_user_form"
            //errorMessage={formState.errors.contact_phone?.message}
            />

            <Select
              size="lg"
              radius="md"
              variant="bordered"
              label={t("supplier_type")}
              disabled={!editMode}
              isRequired={editMode}
              isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              items={supplierTypes ?? []}
              isLoading={supplierTypesLoading}
              errorMessage={formState.errors.supplier_type_id?.message}
              // onChange={({ target: { value } }) => {
              //   setValue("supplier_type_id", value)
              // }}
              defaultSelectedKeys={suppliertype}
              selectedKeys={suppliertype}
              {...register("supplier_type_id", {
                onChange: ({ target: { value } }) => {
                  setSuppliertype(value);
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
              label={t("supli_address")}
              className="md:col-span-4"
              aria-label="firstname_user_form"
              defaultValue={editMode ? "" : " "}
            // errorMessage={formState.errors.address?.message}
            />
          </form>
        </CardBody>
      </Card>

      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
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
      </Tabs>
    </section>
  );
}
