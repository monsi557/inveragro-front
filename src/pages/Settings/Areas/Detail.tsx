import { type ReactNode, useState, useRef, useEffect } from "react";
import { createArea, getUniqueArea, updateArea } from "@/api/areas";
import { type AreaFromType, AreaFormSchema } from "@/configs";
import { DetailsAreaTable, Input, IsEditButton, Textarea } from "@/components";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActualContextID, useLang } from "@/utils";
import { Card, CardBody } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryKey: [`Area-Profile-details`, id],
    queryFn: () => getUniqueArea(id),
  });

  // Form Hooks
  const { formState, handleSubmit, setValue, control } = useForm<AreaFromType>({
    resolver: zodResolver(AreaFormSchema),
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

  function handleManifest(data: AreaFromType) {
    setIsLoading(true);
    if (isNew) {
      toast.promise(createArea(data), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_crtd_are");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Settings/Area", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    } else {
      toast.promise(updateArea({ ...data }), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_uptd_are");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Settings/Area", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    }
  }

  useEffect(() => {
    if (data && !isFetching) {
      setValue("id", id);
      setValue("name", data.name);
      setValue("description", data.description);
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
            <p>{t("area_data")}</p>
            <form
              ref={formRef}
              onSubmit={handleSubmit(handleManifest)}
              className="grid gap-4 md:grid-cols-1 sm:grid-cols-1 sm:pt-2"
            >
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

      <DetailsAreaTable t={t} id={id} />
    </section>
  );
}
