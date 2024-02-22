import { getUniqueEquipmentDetail, createEquipmentType, updateEquipmentType } from "@/api/equipment";
import { Input, IsEditButton, Textarea, DetailsEquipmentTipeTable } from "@/components";
import { type EquipmentTypeFormType, EquipmentTypeFormSchema } from "@/configs";
import { type ReactNode, useState, useEffect, useRef } from "react";
import { Button, Card, CardBody } from "@nextui-org/react";
import { useActualContextID, useLang } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { Trash } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ContextDetailsPage(): ReactNode {
  // Hooks

  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks

  const { data, isFetching } = useQuery({
    queryKey: [`Equipment-Detail-Profile-details`, id],
    queryFn: () => getUniqueEquipmentDetail(id),
  });

  // Form Hooks

  const { handleSubmit, reset, control, formState, setValue } = useForm<EquipmentTypeFormType>({
    resolver: zodResolver(EquipmentTypeFormSchema),
    defaultValues: {
      id: 0,
      name: "",
      description: "",
    },
  });

  // Internal State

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

  function handleManifest(data: EquipmentTypeFormType) {
    setIsLoading(true);
    if (isNew) {
      toast.promise(createEquipmentType(data), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_crtd_emp");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Settings/Equipment", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    } else {
      toast.promise(updateEquipmentType(data), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_uptd_eqpt");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Settings/Equipment", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    }
  }

  function formClean() {
    reset();
  }

  // Effect

  useEffect(() => {
    if (data && !isFetching) {
      setValue("id", id);
      setValue("name", data.name ?? "");
      setValue("description", data.description ?? "");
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
        <Card isBlurred className="border border-foreground">
          <CardBody className="grid grid-cols-1">
            <div className="flex justify-between w-full gap-4">
              <p className="mb-2 text-xl">{t("eqp_data")}</p>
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
            <form ref={formRef} onSubmit={handleSubmit(handleManifest)} className="grid grid-cols-1 gap-4 pt-2">
              <Input
                size="md"
                type="text"
                radius="md"
                name="name"
                control={control}
                variant="bordered"
                label={t("name")}
                isRequired={editMode}
                isReadOnly={!editMode}
                isDisabled={!editMode}
                labelPlacement="outside"
                aria-label="name_area_form"
                defaultValue={editMode ? "" : " "}
                errorMessage={formState.errors.name?.message}
              />
              <Textarea
                size="md"
                type="text"
                radius="md"
                control={control}
                label={t("desc")}
                variant="bordered"
                name="description"
                isRequired={editMode}
                isReadOnly={!editMode}
                isDisabled={!editMode}
                labelPlacement="outside"
                aria-label="description_area_form"
                defaultValue={editMode ? "" : " "}
                errorMessage={formState.errors.description?.message}
              />
            </form>
          </CardBody>
        </Card>
      </section>
      <DetailsEquipmentTipeTable
        t={t}
        id={id}
        nav={nav}
        changeLang={changeLang}
        isDisabled={editMode || isLoading || isNew}
      />
    </section>
  );
}
