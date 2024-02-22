import { GetSelectorUserStatus, GetSelectorUserType, GetTotalAppRoutes, getPoolSelector } from "@/api/selector";
import { AccordeonitemClasses, getRouteName, groupBy, useActualContextID, useLang } from "@/utils";
import { IsEditButton, ShowPasswordToggle, Input } from "@/components";
import { type ReactNode, useState, useRef, useEffect } from "react";
import { createUser, getUniqueUser, updateUser } from "@/api/users";
import { UserFormSchema, UserFormType } from "@/configs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  Card,
  Select,
  Listbox,
  Checkbox,
  CardBody,
  Accordion,
  SelectItem,
  ListboxItem,
  ScrollShadow,
  AccordionItem,
} from "@nextui-org/react";

import type { TAppRoute } from "@/types";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryKey: [`User-Profile-details`, id],
    queryFn: () => getUniqueUser(id),
  });

  const {
    data: UserType,
    isLoading: UserTypeLoading,
    isFetching: UserTypeFetching,
  } = useQuery({ queryKey: ["select-user-type"], queryFn: GetSelectorUserType });

  const {
    data: Status,
    isLoading: statusLoading,
    isFetching: statusFetching,
  } = useQuery({ queryKey: ["select-status"], queryFn: GetSelectorUserStatus });

  const { data: routes } = useQuery({ queryKey: ["select-App-Routes"], queryFn: GetTotalAppRoutes });
  const { data: areas } = useQuery({ queryKey: ["select-App-Areas"], queryFn: getPoolSelector });

  // Form Hooks
  const { register, formState, handleSubmit, setValue, control } = useForm<UserFormType>({
    resolver: zodResolver(UserFormSchema),
    defaultValues: {
      confirm_password: "",
      first_name: "",
      last_name: "",
      password: "",
      document: "",
      email: "",
    },
  });

  // Internal State
  const [selectedRoutes, setSelectedRoutes] = useState<Array<number | string | undefined>>([]);
  const [actualAppRoutes, setActualAppRoutes] = useState<Record<string, TAppRoute[]>>();
  const [selectedKeys, setSelectedKeys] = useState<any | undefined>([""]);
  const [selectedAreas, setSelectedAreas] = useState<Array<string>>([]);
  const [selectUserType, setselectUserType] = useState<number>(1);
  const [selectStatus, setselectStatus] = useState<number>(1);
  const [showPassword, setSP] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState(isFetching);
  const [editMode, setEditMode] = useState(isNew);

  // Ref's
  const formRef = useRef<HTMLFormElement>(null);

  // Function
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

  function setShowPassword() {
    setSP((old) => !old);
  }

  function handleManifest(data: UserFormType) {
    setIsLoading(true);
    if (isNew) {
      toast.promise(createUser(data), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_crtd_us");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Settings/Users", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    } else {
      toast.promise(updateUser({ id: id, ...data }), {
        loading: t("loading"),
        error: () => {
          setIsLoading(false);
          return t("dn_uptd_us");
        },
        success: (response) => {
          setIsLoading(false);
          nav("/Settings/Users", { unstable_viewTransition: true });
          return response ? response.message : "Ok";
        },
      });
    }
  }

  function handleRouteSelect({ id }: TAppRoute, val: boolean): void {
    const newArrRoutes = val && id ? [...selectedRoutes, id] : selectedRoutes.filter((x) => x !== id);
    setSelectedRoutes(() => newArrRoutes);
    setValue("user_Routes", newArrRoutes.toString());
  }

  function manageSelection(keys: any): any {
    const settedKeys = [...(keys as Set<string>).values()];
    setSelectedAreas(settedKeys);
    setValue("user_Areas", settedKeys.toString());
  }

  useEffect(() => {
    if (data && !isFetching) {
      setValue("id", id);
      setValue("email", data.email ?? "");
      setValue("document", data.document ?? "");
      setValue("last_name", data.last_name ?? "");
      setValue("first_name", data.first_name ?? "");
      setValue("user_type_id", (data.Type ? data.Type.id : "1") + "");
      setValue("status_id", (data.Status ? data.Status.id : "1") + "");
      setValue("document_type_id", data.Document_Type ? data.Document_Type.id + "" : "1");

      setselectStatus(() => data.Status?.id ?? 1);
      setselectUserType(() => data.Type?.id ?? 1);

      const broutes = data.Routes?.map((x) => x.Route?.id) ?? [];
      const bareas = (data.Pools ?? []).map((x) => x.Area?.id.toString());

      setSelectedRoutes(() => broutes);
      setValue("user_Routes", broutes.toString());

      setSelectedAreas(() => bareas ?? []);
      setValue("user_Areas", bareas.toString());
    }

    if (routes) setActualAppRoutes(() => groupBy(routes ?? [], (a) => a.route_category ?? ""));
    setIsLoading((_) => false);
  }, [data, routes]);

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
        <Card isBlurred className="border border-foreground">
          <CardBody className="grid grid-cols-1">
            <p>{t("user_data")}</p>
            <form
              ref={formRef}
              onSubmit={handleSubmit(handleManifest)}
              className="grid gap-4 md:grid-cols-4 sm:grid-cols-1 sm:pt-2"
            >
              <div className="grid col-span-4 gap-4 md:grid-cols-4 sm:grid-cols-1">
                <Input
                  size="md"
                  type="text"
                  radius="md"
                  control={control}
                  name="first_name"
                  variant="bordered"
                  label={t("names")}
                  isRequired={editMode}
                  isReadOnly={!editMode}
                  isDisabled={!editMode}
                  labelPlacement="outside"
                  aria-label="first_name_user_form"
                  defaultValue={editMode ? "" : " "}
                  errorMessage={formState.errors.first_name?.message}
                />

                <Input
                  size="md"
                  type="text"
                  radius="md"
                  name="last_name"
                  control={control}
                  variant="bordered"
                  isRequired={editMode}
                  isDisabled={!editMode}
                  isReadOnly={!editMode}
                  label={t("lastnames")}
                  labelPlacement="outside"
                  aria-label="last_name_user_form"
                  defaultValue={editMode ? "" : " "}
                  errorMessage={formState.errors.last_name?.message}
                />

                <Input
                  size="md"
                  type="email"
                  radius="md"
                  name="email"
                  control={control}
                  variant="bordered"
                  label={t("email")}
                  isRequired={editMode}
                  isDisabled={!editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  aria-label="email_user_form"
                  defaultValue={editMode ? "" : " "}
                  errorMessage={formState.errors.email?.message}
                />

                <Input
                  size="md"
                  type="text"
                  radius="md"
                  name="document"
                  control={control}
                  variant="bordered"
                  isRequired={editMode}
                  isDisabled={!editMode}
                  isReadOnly={!editMode}
                  label={t("document_id")}
                  labelPlacement="outside"
                  aria-label="document_id_user_form"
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
                      </select>
                    </>
                  }
                />

                <Select
                  size="md"
                  radius="md"
                  variant="bordered"
                  isRequired={editMode}
                  isDisabled={!editMode}
                  items={UserType ?? []}
                  label={t("user_type")}
                  value={selectUserType}
                  disallowEmptySelection
                  labelPlacement="outside"
                  aria-label="user_type_selector_user_form"
                  isLoading={UserTypeLoading || UserTypeFetching}
                  errorMessage={formState.errors.user_type_id?.message}
                  selectedKeys={UserTypeLoading || UserTypeFetching ? [] : [(selectUserType ?? "").toString()]}
                  {...register("user_type_id", { onChange: ({ target: { value: v } }) => setselectUserType(+v) })}
                >
                  {(item) => <SelectItem key={item.id}>{item.name}</SelectItem>}
                </Select>

                <Select
                  size="md"
                  radius="md"
                  variant="bordered"
                  label={t("status")}
                  value={selectStatus}
                  items={Status ?? []}
                  isRequired={editMode}
                  isDisabled={!editMode}
                  disallowEmptySelection
                  labelPlacement="outside"
                  aria-label="user_status_selector_user_form"
                  isLoading={statusLoading || statusFetching}
                  errorMessage={formState.errors.status_id?.message}
                  selectedKeys={statusLoading || statusFetching ? [] : [(selectStatus ?? "").toString()]}
                  {...register("status_id", { onChange: ({ target: { value: v } }) => setselectStatus(+v) })}
                >
                  {(item) => <SelectItem key={item.id}>{item.name}</SelectItem>}
                </Select>

                <Input
                  size="md"
                  radius="md"
                  name="password"
                  control={control}
                  variant="bordered"
                  isDisabled={!editMode}
                  isReadOnly={!editMode}
                  labelPlacement="outside"
                  label={t("log_password")}
                  isRequired={editMode && isNew}
                  aria-label="password_user_form"
                  className={editMode ? "" : "hidden"}
                  type={showPassword ? "text" : "password"}
                  errorMessage={formState.errors.password?.message}
                  endContent={<ShowPasswordToggle isSelected={showPassword} changeSelect={setShowPassword} />}
                />

                <Input
                  size="md"
                  radius="md"
                  control={control}
                  variant="bordered"
                  isDisabled={!editMode}
                  isReadOnly={!editMode}
                  name="confirm_password"
                  labelPlacement="outside"
                  label={t("conf_password")}
                  isRequired={editMode && isNew}
                  className={editMode ? "" : "hidden"}
                  aria-label="confirm_password_user_form"
                  type={showPassword ? "text" : "password"}
                  errorMessage={formState.errors.confirm_password?.message}
                  endContent={<ShowPasswordToggle isSelected={showPassword} changeSelect={setShowPassword} />}
                />
              </div>
            </form>
          </CardBody>
        </Card>
      </section>

      {/* Permissons && Areas */}
      <section className="mt-2 mb-4">
        <Card isBlurred className="border border-foreground">
          <CardBody className="grid grid-cols-1">
            <div className="flex justify-between">
              <p>{t("user_routes_n_areas")}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-1 md:grid-cols-2">
              {/* Routes */}
              <Accordion
                isCompact
                selectedKeys={selectedKeys}
                itemClasses={AccordeonitemClasses}
                onSelectionChange={setSelectedKeys}
                className="mt-4 border rounded-md border-foreground"
              >
                {Object.entries(actualAppRoutes ?? {}).map(([name, content], i) => (
                  <AccordionItem key={i} aria-label={`Accordion ${name} ${i}`} title={t(name.toLowerCase())}>
                    <div className="w-full">
                      {content.map((x) => (
                        <div className="flex justify-between pb-4" key={x.route}>
                          <p className="capitalize">{t(getRouteName(x.route))}</p>
                          <Checkbox
                            color="primary"
                            isReadOnly={!editMode}
                            isSelected={selectedRoutes.includes(x.id)}
                            onValueChange={(val) => handleRouteSelect(x, val)}
                          >
                            {t("assign")}
                          </Checkbox>
                        </div>
                      ))}
                    </div>
                  </AccordionItem>
                ))}
              </Accordion>
              {/* Areas */}
              <Card isBlurred className="mt-4 border border-foreground">
                <div className="w-full my-2">
                  <ScrollShadow hideScrollBar className="w-full flex py-0.5 px-2 gap-1 h-[270px]">
                    <Listbox
                      items={areas ?? []}
                      selectionMode="multiple"
                      aria-label="Dynamic Actions"
                      selectedKeys={selectedAreas}
                      onSelectionChange={manageSelection}
                      disabledKeys={editMode ? [] : (areas ?? []).map((x) => x.id.toString())}
                    >
                      {({ name, id }) => <ListboxItem key={id ?? ""}>{name}</ListboxItem>}
                    </Listbox>
                  </ScrollShadow>
                </div>
              </Card>
            </div>
          </CardBody>
        </Card>
      </section>
    </section>
  );
}
