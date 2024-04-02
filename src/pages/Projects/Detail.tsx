// import { type ReactNode} from "react";
// //import { type ReactNode, useRef, useState } from "react";
// // import { useActualContextID, useLang } from "@/utils";
// // import { getUniqueProject } from "@/api/projects";
// // import { useQuery } from "@tanstack/react-query";

// export default function ContextDetailsPage(): ReactNode {
//   // Hooks
//   //const { t } = useLang();
//  // const { id, isNew, nav } = useActualContextID();

//   // Queryed Hooks
//   // const { data, isFetching } = useQuery({
//   //   queryKey: [`Project-Profile-details`, id],
//   //   queryFn: () => getUniqueProject(id),
//   // });

//   // const formRef = useRef<HTMLFormElement>(null);

//   // const [editMode, setEditMode] = useState(isNew);
//   // const [operatorName, setOperatorName] = useState("");
//   // const [isLoading, setIsLoading] = useState(isFetching);
//   // const [selectedValue, setSelectedValue] = useState("1");
//   return <></>
//  return <>{isNew}</>;
// }

import { createProject, getUniqueProject, updateProject } from "@/api/projects";
import { type ReactNode, useState, useEffect, useRef } from "react";
import { ProjectFormSchema, ProjectFormType } from "@/configs";
import { useActualContextID, useLang } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardBody, Select, SelectItem } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { Input, IsEditButton, Textarea } from "@/components";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
//import { getItemStatusSelector } from "@/api/selector";

export default function ContextDetailsPage(): ReactNode {
  // Hooks

  const { t } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryKey: [`Employee-Profile-details`, id],
    queryFn: () => getUniqueProject(id),
  });


  // const {
  //   data: serviceStatus,
  //   isLoading: serviceStatusLoad,
  //   isFetching: serviceStatusFetch,
  // } = useQuery({ queryKey: ["Item-Status-Selector"], queryFn: getItemStatusSelector });




  // Form Hooks

  const {  formState, control, handleSubmit, setValue } = useForm<ProjectFormType>({
    resolver: zodResolver(ProjectFormSchema),
    defaultValues: {
      id: 0,
      status_id: 1,
      description: "",
      lenght: "",
      latitude: "",
      province_id: 0,
      responsible_id: 1
    },
  });

  // Internal State
  // const [status, setStatus] = useState(1);
  const [isLoading, setIsLoading] = useState(isFetching);
  const [editMode, setEditMode] = useState(isNew);

  // Ref's

  const formRef = useRef<HTMLFormElement>(null);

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

  function handleManifest(data: ProjectFormType) {
    setIsLoading(true);
    if (isNew) {
      toast.promise(createProject(data), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_crtd_emp");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Projects/List", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    } else {
      toast.promise(updateProject({ ...data }), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_uptd_emp");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Projects/List", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    }
  }

  // Effect

  useEffect(() => {
    if (data && !isFetching) {
      setValue("id", id);
      setValue("name", data?.name);
      setValue("description", data?.description);
      setValue("latitude", data?.latitude);
      setValue("lenght", data?.lenght);
      setValue("province_id", data?.province_id);
      setValue("status_id", data?.status_id);
      setValue("responsible_id", data?.responsible_id);
    }
    setIsLoading((_) => false);
  }, [data]);

  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-6">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} :</p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <IsEditButton t={t} is={editMode} pressAction={editMode ? legalSave : macroClick} isLoading={isLoading} />
      </section>

      <section className="mt-2 mb-4">
        <Card isBlurred className="">
          <CardBody className="grid grid-cols-1">
            <p>{t("pro_data")}</p>
            <form
              ref={formRef}
              onSubmit={handleSubmit(handleManifest)}
              className="grid gap-4 mt-4 md:grid-cols-2 sm:grid-cols-1"
            >
              <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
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

                {/* <Input
                  size="lg"
                  radius="md"
                  type="number"
                  name="province_id"
                  control={control}
                  variant="bordered"
                  disabled={!editMode}
                  label={t("Province")}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  className="remove-arrow"
                  labelPlacement="outside"
                  aria-label="price_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                   errorMessage={formState.errors.province_id?.message}
                /> */}
                <Select
                  size="lg"
                  isRequired
                  variant="bordered"
                  label={t("Province")}
                  className="max-w-xs"
                  onChange={({ target: { value } }) => {
                    setValue("province_id", Number(value))
                  }}
                  labelPlacement="outside"
                  errorMessage={formState.errors.province_id?.message}
                // selectedKeys={invoiceData?.currency_type_id ? String(invoiceData?.currency_type_id) : "1"}
                >
                  <SelectItem key={31} value={31}>
                    Santo Domingo
                  </SelectItem>
                  <SelectItem key={30} value={30}>
                    Distrito Nacional
                  </SelectItem>

                </Select>

                <Input
                  size="lg"
                  name="lenght"
                  radius="md"
                  onlyNumbers
                  control={control}
                  label={t("lenght")}
                  variant="bordered"
                  disabled={!editMode}
                  // isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  aria-label="cost_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.lenght?.message}
                />

                <Input
                  size="lg"
                  radius="md"
                  name="latitude"
                  type="number"
                  control={control}
                  variant="bordered"
                  label={t("latitude")}
                  disabled={!editMode}
                  // isRequired={editMode}
                  isReadOnly={!editMode}
                  className="remove-arrow"
                  labelPlacement="outside"
                  aria-label="price_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.latitude?.message}
                />



<Select
                  size="lg"
                  isRequired
                  variant="bordered"
                  label={t("Province")}
                  className="max-w-xs"
                  onChange={({ target: { value } }) => {
                    setValue("status_id", Number(value))
                  }}
                  labelPlacement="outside"
                  errorMessage={formState.errors.status_id?.message}
                // selectedKeys={invoiceData?.currency_type_id ? String(invoiceData?.currency_type_id) : "1"}
                >
                  <SelectItem key={1} value={1}>
                    Activo
                  </SelectItem>
                  <SelectItem key={2} value={2}>
                    Inactivo
                  </SelectItem>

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
                errorMessage={formState.errors.description?.message}
              />
            </form>
          </CardBody>
        </Card>
      </section>
    </section>
  );
}

