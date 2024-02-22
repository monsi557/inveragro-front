import { createProject, getUniqueProject, updateProject } from "@/api/projects";
import { type ReactNode, useState, useEffect, useRef } from "react";
import { ProjectFormSchema, ProjectFormType } from "@/configs";
import { useActualContextID, useLang } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardBody } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { IsEditButton } from "@/components";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

export default function ContextDetailsPage(): ReactNode {
  // Hooks

  const { t } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks

  const { data, isFetching } = useQuery({
    queryKey: [`Employee-Profile-details`, id],
    queryFn: () => getUniqueProject(id),
  });

  // Form Hooks

  const { handleSubmit } = useForm<ProjectFormType>({
    resolver: zodResolver(ProjectFormSchema),
    defaultValues: {
      id: 0,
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
          nav("/Settings/Employee", { unstable_viewTransition: true });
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
          nav("/Settings/Employee", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    }
  }

  // Effect

  useEffect(() => {
    if (data && !isFetching) {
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
            <p>{t("pro_data")}</p>
            <form
              ref={formRef}
              onSubmit={handleSubmit(handleManifest)}
              className="grid gap-4 md:grid-cols-1 sm:grid-cols-1 sm:pt-2"
            ></form>
          </CardBody>
        </Card>
      </section>
    </section>
  );
}
