import { createProject, getUniqueProject, updateProject } from "@/api/projects";
import { type ReactNode, useState, useEffect, useRef } from "react";
import { ProjectFormSchema, ProjectFormType } from "@/configs";
import { useActualContextID, useLang } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardBody, Select, SelectItem, Tab, Tabs } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { DetailsDOPPSProjecsTable, DetailsDOPProjecsTable, DetailsUSDProjecsTable, Input, IsEditButton, Textarea } from "@/components";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { getProjectStatusSelector, getProvincesSelector } from "@/api/selector";
//import { getItemStatusSelector } from "@/api/selector";

export default function ContextDetailsPage(): ReactNode {
  // Hooks

  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks


  const { data: projectStatus, isLoading: projectStatusLoading } = useQuery({
    queryKey: ["select-projectStatus"],
    queryFn: getProjectStatusSelector,
  });

  const { data: provinces, isLoading: provincesLoading } = useQuery({
    queryKey: ["select-provinces"],
    queryFn: getProvincesSelector,
  });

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

  const { formState, control, setValue,getValues } = useForm<ProjectFormType>({
    resolver: zodResolver(ProjectFormSchema),
    defaultValues: {
      id: 0,
      status_id: 1,
      description: "",
      //   lenght: "",
      //  latitude: "",
      province_id: 31,
      responsible_id: 1,
      location: "",
      start_date: "09/04/2024",
      end_date: ""
    },
  });

  // Internal State
  // const [status, setStatus] = useState(1);
  const [isLoading, setIsLoading] = useState(isFetching);
  const [editMode, setEditMode] = useState(isNew);

  // Ref's
  const formRef = useRef<HTMLFormElement>(null);

  // Functions
  console.log()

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

  function handleManifest() {
    
    setIsLoading(true);
    try {
      if (isNew) {
        toast.promise(createProject(getValues()), {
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
        toast.promise(updateProject(getValues()), {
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
    } catch (error) {
      console.log(error)
    }
 
  }

  // Effect

  useEffect(() => {
    if (data && !isFetching) {

      setValue("id", id);
      setValue("name", data?.name);
      setValue("description", data?.description);
      // setValue("latitude", data?.latitude);
      setValue("location", data?.location)
      // setValue("lenght", data?.lenght);
      setValue("province_id", data?.province_id);
      setValue("status_id", data?.status_id);
      setValue("responsible_id", data?.responsible_id);
      setValue("start_date", data?.start_date);
      setValue("end_date", data?.end_date);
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

      <section className="mt-2 mb-4">
        <Card isBlurred className="">
          <CardBody className="grid grid-cols-1">
            <p>{t("pro_data")}</p>
            <form
              ref={formRef}
              onSubmit={()=> {
                handleManifest()
              }}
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
                {/* <Select
                  size="lg"
                  isRequired
                  variant="bordered"
                  label={t("province")}
                  className="max-w-xs"
                  onChange={({ target: { value } }) => {
                    setValue("province_id", Number(value))
                  }}
                  labelPlacement="outside"
                  errorMessage={formState.errors.province_id?.message}
                  selectedKeys={data?.province_id === 31 ? "1" : "2"}
                >
                  <SelectItem key={1} value={31}>
                    Santo Domingo
                  </SelectItem>
                  <SelectItem key={2} value={30}>
                    Distrito Nacional
                  </SelectItem>

                </Select> */}

                <Select
                  size="lg"
                  variant="bordered"
                  label={t("province")}
                  disabled={!editMode}
                  isRequired={editMode}
                  isDisabled={!editMode}
                  disallowEmptySelection
                  labelPlacement="outside"
                  items={provinces ?? []}
                  isLoading={provincesLoading}
                  errorMessage={formState.errors.province_id?.message}
                  onChange={({ target: { value } }) => {
                    setValue("province_id", Number(value))
                  }}
                // selectedKeys={isLoading || selectedValue === "" ? [] : [selectedValue + ""]}
                // {...register("status_type_id", {
                //   onChange: ({ target: { value } }) => {
                //     setSelectedValue(value);
                //     return value;
                //   },
                // })}
                >
                  {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
                </Select>

                <Input
                  size="lg"
                  name="location"
                  radius="md"
                  control={control}
                  label={t("location")}
                  variant="bordered"
                  disabled={!editMode}
                  // isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  aria-label="cost_services_form"
                  defaultValue={isNew ? " " : " "}
                  classNames={{ input: "no-spinner" }}
                  errorMessage={formState.errors.location?.message}
                />

                <Select
                  size="lg"
                  radius="md"
                  name="status_id"
                  variant="bordered"
                  label={t("status")}
                  disabled={!editMode}
                  isRequired={editMode}
                  isDisabled={!editMode}
                  disallowEmptySelection
                  labelPlacement="outside"
                  items={projectStatus ?? []}
                  isLoading={projectStatusLoading}
                  errorMessage={formState.errors.status_id?.message}
                  onChange={({ target: { value } }) => {
                    setValue("status_id", Number(value))
                  }}
                // selectedKeys={isLoading || selectedValue === "" ? [] : [selectedValue + ""]}
                // {...register("status_type_id", {
                //   onChange: ({ target: { value } }) => {
                //     setSelectedValue(value);
                //     return value;
                //   },
                // })}
                >
                  {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
                </Select>
                {/* 
                <Select
                  size="lg"
                  isRequired
                  variant="bordered"
                  label={t("status")}
                  disabled={!editMode}
                  className="max-w-xs"
                  onChange={({ target: { value } }) => {
                    setValue("status_id", Number(value))
                  }}
                  labelPlacement="outside"
                  items={projectStatus ?? []}
                  isLoading={projectStatusLoading}
                  errorMessage={formState.errors.status_id?.message}
                  selectedKeys={data?.status_id ? String(data?.status_id) : "1"}
                >
                  {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}

                </Select> */}
                <Input
                  size="md"
                  type="date"
                  radius="md"
                  name="start_date"
                  control={control}
                  label={t("start_date")}
                  variant="bordered"
                  disabled={!editMode}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  aria-label="name_services_form"
                  defaultValue={isNew ? " " : " "}
                //errorMessage={formState.errors.Year?.message}
                />
                <Input
                  size="md"
                  type="date"
                  radius="md"
                  name="end_date"
                  control={control}
                  label={t("end_date")}
                  variant="bordered"
                  disabled={!editMode}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  aria-label="name_services_form"
                  defaultValue={isNew ? " " : " "}
                  errorMessage={formState.errors.end_date?.message}
                />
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
      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="DOP" title={t("DOP")}>
          <DetailsDOPProjecsTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
        <Tab key="USD" title={t("USD")}>
          <DetailsUSDProjecsTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
      </Tabs>
      
      {/* <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="DOP" title={t("DOP")}> */}
          <DetailsDOPPSProjecsTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        {/* </Tab>
        <Tab key="USD" title={t("USD")}>
          <DetailsUSDPSProjecsTable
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

