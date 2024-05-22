import { Button, Card, CardBody, Select, SelectItem, Input as NInput, Selection } from "@nextui-org/react";
import { DetailsEquipmentTable, Input, IsEditButton, SearchEmployee } from "@/components";
import { createEquipment, getUniqueEquipment, updateEquipment } from "@/api/equipment";
import { EquipmentFormSchema, type EquipmentFormType } from "@/configs";
import { type ReactNode, useState, useRef, useEffect } from "react";
import { getEquipmentTypeSelector, getProjecSelector,} from "@/api/selector";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActualContextID, useLang } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { Trash } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { TEmployee } from "@/types";
import { z } from "zod";
import SelectYear from "@/components/common/SelectYear";



export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();
  const [errors, setErrors] = useState<object>([])

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryKey: [`Equipment-Profile-details`, id],
    queryFn: () => getUniqueEquipment(id),
  });

  const { data: equipmentStatus, isLoading: equipmentStatusLoading } = useQuery({
    queryKey: [`Equipment-Type-Selector`],
    queryFn: () => getEquipmentTypeSelector(),
  });
  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["select-projectSelector"],
    queryFn: getProjecSelector,
  });

  const { formState, handleSubmit, control, reset, register, setValue } = useForm<EquipmentFormType>({
    resolver: zodResolver(EquipmentFormSchema),
    defaultValues: {
      brand: "",
      model: "",
      plate: "",
      type_id: "1",
      description: "",
      operator_id: "",
      chasis_number: "",
      hourly_consume: 0,
      travel_consume: 0,
      default_consume: 0,
      Year: "",
      Projects: ""
    },
  });

  const formRef = useRef<HTMLFormElement>(null);

  const [editMode, setEditMode] = useState(isNew);
  const [operatorName, setOperatorName] = useState("");
  const [isLoading, setIsLoading] = useState(isFetching);
  const [selectedValue, setSelectedValue] = useState("1");
  // @ts-ignore
  const [selectProjects, setSelectedProject] = useState<Selection>(new Set([""]));


  function handleManifest(data: EquipmentFormType) {
    data.Projects = Array.from(selectProjects)
    try {
      if (isNew) {
        console.log(data)
        toast.promise(createEquipment(data), {
          loading: t("loading"),
          // error: t("dn_cr_us"),
          error: (e) => {
            console.log(e)
            return t("asegurese que todos los campos esten correctamente e intente de nuevo")
          },
          success: (response) => {
            nav("/Equipments/List", { unstable_viewTransition: true });
            return response ? response.message : "Ok";
          },
        });
      } else {
        toast.promise(updateEquipment(data), {
          loading: t("loading"),
          error: (error) => {
            console.log(error)
            console.log(errors)
            if (error?.message) {
              return error?.message
            }
            // setErrors(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}));
            return t("dn_cr_us")
          },
          success: (response) => {
            nav("/Equipments/List", { unstable_viewTransition: true });
            return response ? response.message : "Ok";
          },
        });
      }
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.log(error)
        console.log(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}))
        setErrors(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}));
      }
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
  }

  function dataCollectingFN(data: TEmployee) {
    setValue("operator_id", data.id + "");
    setOperatorName(data.first_name + " " + data.last_name);
  }

  useEffect(() => {
    if (data && !isLoading) {
      const projectdata = data.Projects ? data.Projects?.map((pj) => {
        return String(pj.Projects.id)
      }) : new Set(["1"])
      setValue("operator_id", data.Operator ? data.Operator.id.toString() : "");
      setValue("type_id", data.Type ? data.Type.id.toString() : "");
      setValue("Year", data.Year ? data.Year.toString() : "");
      setValue("default_consume", data.default_consume ? Number(data.default_consume) : 0);
      setValue("hourly_consume", data.hourly_consume ? Number(data.hourly_consume) : 0);
      setValue("travel_consume", data.travel_consume ? Number(data.travel_consume) : 0);
      setValue("chasis_number", data.chasis_number ?? "");
      setValue("description", data.description ?? "");
      setValue("brand", data.brand ?? "");
      setValue("model", data.model ?? "");
      setValue("plate", data.plate ?? "");
      setValue("id", id);
      // @ts-ignore
      setSelectedProject(projectdata)

      setOperatorName((_) => (data.Operator ? data.Operator.first_name + " " + data.Operator.last_name : ""));
    }

    setIsLoading((_) => false);
  }, [data, isLoading]);


  const validateAlphanumeric = (e: any) => {
    const isValid = /^[a-zA-Z0-9]*$/.test(e.target.value);
    if (isValid) {
      setValue(e.target.name, e.target.value)
    } else {
      setValue(e.target.name, "")
      toast.error(`El campo ${e.target.name} debe ser alphanumerico`)
    }
  };


  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-6">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} : </p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <IsEditButton t={t} is={editMode} pressAction={editMode ? legalSave : macroClick} />
      </section>

      <Card isBlurred className="">
        <CardBody className="grid grid-cols-1">
          <div className="flex justify-between w-full gap-4">
            <p className="mb-2 text-xl">{t("equip_data")}</p>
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
            className="grid grid-cols-1 gap-4 pt-8 pb-10 md:grid-cols-4"
          >
            <Input
              size="md"
              type="text"
              radius="md"
              name="model"
              control={control}
              label={t("model")}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              aria-label="name_services_form"
              defaultValue={isNew ? "" : " "}
              errorMessage={formState.errors.model?.message}
            />

            <Input
              size="md"
              type="text"
              radius="md"
              name="brand"
              control={control}
              label={t("brand")}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              aria-label="name_services_form"
              defaultValue={isNew ? "" : " "}
              errorMessage={formState.errors.brand?.message}
            />

            {/* <Input
              size="md"
              type="date"
              radius="md"
              name="Year"
              control={control}
              label={t("year")}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              aria-label="name_services_form"
              defaultValue={isNew ? " " : " "}
              errorMessage={formState.errors.Year?.message}
            /> */}
            <SelectYear name="Year" setValue={setValue} value={data?.Year} labelPlacement="outside" />

            <Input
              size="md"
              type="text"
              radius="md"
              //name="plate"
              control={control}
              label={t("plate")}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              aria-label="name_services_form"
              defaultValue={isNew ? "" : " "}
              errorMessage={formState.errors.plate?.message}
              {...register("plate", {
                onChange: (e) => {
                  validateAlphanumeric(e)
                },
              })}
            />

            <Input
              size="md"
              type="text"
              radius="md"
              control={control}
              variant="bordered"
              label={t("chasis")}
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              aria-label="name_services_form"
              defaultValue={isNew ? "" : " "}
              errorMessage={formState.errors.chasis_number?.message}
              {...register("chasis_number", {
                onChange: (e) => {
                  validateAlphanumeric(e)
                },
              })}
            />

            {/* <Input
              size="md"
              type="number"
              radius="md"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              name="default_consume"
              isReadOnly={!editMode}
              label={t("def_consume")}
              labelPlacement="outside"
              aria-label="name_services_form"
              defaultValue={isNew ? "" : " "}
             // errorMessage={formState.errors.default_consume?.message}
            /> */}

            {/* <Input
              size="md"
              type="number"
              radius="md"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              name="hourly_consume"
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("hrly_consume")}
              aria-label="name_services_form"
              defaultValue={isNew ? "" : " "}
            //  errorMessage={formState.errors.hourly_consume?.message}
            /> */}

            {/* <Input
              size="md"
              type="number"
              radius="md"
              control={control}
              variant="bordered"
              disabled={!editMode}
              isRequired={editMode}
              name="travel_consume"
              isReadOnly={!editMode}
              labelPlacement="outside"
              label={t("travel_consume")}
              defaultValue={isNew ? "" : " "}
              aria-label="travel_consume_services_form"
             // errorMessage={formState.errors.travel_consume?.message}
            /> */}

            <NInput
              size="md"
              radius="md"
              disabled={true}
              variant="bordered"
              name="operator_name"
              value={operatorName}
              isRequired={editMode}
              label={t("operator")}
              isReadOnly={!editMode}
              labelPlacement="outside"
              defaultValue={isNew ? "" : " "}
              aria-label="travel_consume_services_form"
              errorMessage={formState.errors.operator_id?.message}
              endContent={<SearchEmployee t={t} dataCollectorFn={dataCollectingFN} setInvoiceData={() => { }} invoiceData={[]} errors={undefined} />}
            />

            <Select
              size="md"
              radius="md"
              variant="bordered"
              disabled={!editMode}
              label={t("eqp_type")}
              isRequired={editMode}
              isDisabled={!editMode}

              labelPlacement="outside"
              items={equipmentStatus ?? []}
              isLoading={equipmentStatusLoading}
              errorMessage={formState.errors.type_id?.message}
              selectedKeys={equipmentStatusLoading ? [] : [selectedValue + ""]}
              {...register("type_id", {
                onChange: ({ target: { value } }) => {
                  setSelectedValue(value);
                  return value;
                },
              })}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select>

            <div className="flex w-full max-w-xs flex-col gap-2">
              <Select
                size="md"
                radius="md"
                variant="bordered"
                disabled={!editMode}
                label={t("projects")}
                selectionMode="multiple"
                placeholder={t("projects")}
                selectedKeys={selectProjects}
                className="max-w-xs"
                onSelectionChange={setSelectedProject}
                isRequired={editMode}
                isDisabled={!editMode}
                disallowEmptySelection
                labelPlacement="outside"

              >
                {!projectsLoading && projects ? projects.map((project: any) => (
                  <SelectItem key={project.id} value={project.value}>
                    {project.name}
                  </SelectItem>
                )) : <SelectItem key={"1"}>
                </SelectItem>}
              </Select>
              {/* <p className="text-small text-default-500">Selected: {Array.from(selectProjects).join(", ")}</p> */}
            </div>
            {/* <Select
              size="md"
              radius="md"
              variant="bordered"
              disabled={!editMode}
              label={t("projects")}
            selectionMode="multiple"
              isRequired={editMode}
              isDisabled={!editMode}
              disallowEmptySelection
              labelPlacement="outside"
              items={projects ?? []}
              isLoading={projectsLoading}
              errorMessage={formState.errors.type_id?.message}
              selectedKeys={projectsLoading ? [] : [selectedProject + ""]}
              {...register("Projects", {
                
                onChange: ({ target: { value } }) => {
                  console.log(value)
                  setSelectedProject();
                  return value;
                },
              })}
            >
              {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
            </Select> */}

            <Input
              size="md"
              type="text"
              radius="md"
              label={t("desc")}
              control={control}
              variant="bordered"
              name="description"
              disabled={!editMode}
              isRequired={editMode}
              isReadOnly={!editMode}
              labelPlacement="outside"
              defaultValue={isNew ? "" : " "}
              className="col-span-1 md:col-span-2"
              aria-label="description_services_form"
              errorMessage={formState.errors.description?.message}
            />
          </form>
        </CardBody>
      </Card>

      <DetailsEquipmentTable
        t={t}
        id={id}
        nav={nav}
        changeLang={changeLang}
        isDisabled={editMode || isLoading || isNew}
      />
    </section>
  );
}
