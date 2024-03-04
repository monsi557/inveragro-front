import { Button, Card, CardBody, Select, SelectItem, Tab, Tabs } from "@nextui-org/react";
import { createEmployee, getUniqueEmployee, updateEmployee } from "@/api/employee";
import { EmployeeFormSchema, type EmployeeFormType } from "@/configs";
import { type ReactNode, useState, useRef, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useActualContextID, useLang } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { Trash } from "@phosphor-icons/react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  getSelectorPaymentType,
  getSelectorEmployeeType,
  getSelectorEmployeeStatus,
  getSelectorEmployeeNacionality,
} from "@/api/selector";
import {
  Input,
  IsEditButton,
  DetailsEmployeesPaymentsTable,
  DetailsEmployeesProjectsTable,
  DetailsEmployeesEquipmentsTable,
} from "@/components";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t, changeLang } = useLang();
  const { id, isNew, nav } = useActualContextID();

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryKey: [`Employee-Profile-details`, id],
    queryFn: () => getUniqueEmployee(id),
  });

  const { data: employeeStatus, isLoading: employeeStatusLoading } = useQuery({
    queryKey: ["select-employee-status"],
    queryFn: getSelectorEmployeeStatus,
  });

  const { data: nacionalityStatus, isLoading: nacionalityStatusLoading } = useQuery({
    queryKey: ["select-nacionality-status"],
    queryFn: getSelectorEmployeeNacionality,
  });

  const { data: employeeType, isLoading: employeeTypeLoading } = useQuery({
    queryKey: ["select-employee-type-status"],
    queryFn: getSelectorEmployeeType,
  });

  const { data: paymentType, isLoading: paymentTypeLoading } = useQuery({
    queryKey: ["select-payment-type-status"],
    queryFn: getSelectorPaymentType,
  });

  // Form Hooks
  const { formState, handleSubmit, control, reset, register, setValue } = useForm<EmployeeFormType>({
    resolver: zodResolver(EmployeeFormSchema),
    defaultValues: {
      id: id,
      salary: 0,
      document: "",
      last_name: "",
      first_name: "",
      status_id: "1",
      nacionality_id: "51",
      payment_type_id: "1",
      document_type_id: "1",
      employee_type_id: "1",
      birth_date: new Date().toString(),
      contract_date: new Date().toString(),
    },
  });

  // Internal State
  const [selectedNacionality, setSelectedNacionality] = useState("51");
  const [selectedPaymentType, setSelectedPaymentType] = useState("1");
  const [selectedEmpType, setSelectedEmpType] = useState("1");
  const [selectedValue, setSelectedValue] = useState("1");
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

  function handleManifest(data: EmployeeFormType) {
    setIsLoading(true);
    if (isNew) {
      toast.promise(createEmployee(data), {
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
      toast.promise(updateEmployee({ ...data }), {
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

  function formClean() {
    setSelectedNacionality("51");
    setSelectedEmpType("1");
    setSelectedValue("1");
    reset();
  }

  useEffect(() => {
 
    if (data && !isFetching) {
      setValue("id", id);
      setValue("salary", data.salary ? Number(data.salary) : 0);
      setValue("document", data.document ?? "");
      setValue("last_name", data.last_name ?? "");
      setValue("first_name", data.first_name ?? "");
      setValue("birth_date", data.birth_date ?? "");
      setValue("contract_date", new Date(data.contract_date ?? "").toString() ?? "");
      setValue("salary_type", data?.Salary_type?.id ? String(data?.Salary_type?.id): "")

      // setValue("document_type_id");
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
              <p className="mb-2 text-xl">{t("emp_data")}</p>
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
              className="grid grid-cols-1 gap-4 pt-2 pb-2 md:grid-cols-5"
            >
              <Input
                size="lg"
                type="text"
                radius="md"
                name="first_name"
                control={control}
                label={t("names")}
                variant="bordered"
                disabled={!editMode}
                isRequired={editMode}
                isReadOnly={!editMode}
                labelPlacement="outside"
                aria-label="firstname_user_form"
                defaultValue={editMode ? "" : " "}
                errorMessage={formState.errors.first_name?.message}
              />

              <Input
                size="lg"
                type="text"
                radius="md"
                name="last_name"
                control={control}
                variant="bordered"
                disabled={!editMode}
                isRequired={editMode}
                isReadOnly={!editMode}
                label={t("lastnames")}
                labelPlacement="outside"
                aria-label="last_name_user_form"
                defaultValue={editMode ? "" : " "}
                errorMessage={formState.errors.last_name?.message}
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
                label={t("document_id")}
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
                type="date"
                radius="md"
                name="birth_date"
                control={control}
                variant="bordered"
                disabled={!editMode}
                isRequired={editMode}
                isReadOnly={!editMode}
                label={t("birth_date")}
                labelPlacement="outside"
                aria-label="birth_date_user_form"
                defaultValue={editMode ? "" : " "}
                errorMessage={formState.errors.birth_date?.message}
              />

              <Input
                size="lg"
                type="date"
                radius="md"
                control={control}
                variant="bordered"
                name="contract_date"
                disabled={!editMode}
                isRequired={editMode}
                isReadOnly={!editMode}
                labelPlacement="outside"
                label={t("contract_date")}
                defaultValue={editMode ? "" : " "}
                aria-label="contract_date_user_form"
                errorMessage={formState.errors.contract_date?.message}
              />

              <Select
                size="lg"
                radius="md"
                variant="bordered"
                disabled={!editMode}
                isRequired={editMode}
                isDisabled={!editMode}
                disallowEmptySelection
                labelPlacement="outside"
                label={t("payment_type")}
                items={paymentType ?? []}
                isLoading={paymentTypeLoading}
                errorMessage={formState.errors.salary_type?.message}
                selectedKeys={paymentTypeLoading ? [] : [selectedPaymentType + ""]}
                {...register("salary_type", {
                  onChange: ({ target: { value } }) => {
                    setSelectedPaymentType(value);
                    return value;
                  },
                })}
              >
                {(item) => <SelectItem key={item.id}>{t(item.name.toLowerCase())}</SelectItem>}
              </Select>

              <Input
                size="lg"
                type="text"
                radius="md"
                name="salary"
                startContent="$"
                control={control}
                variant="bordered"
                label={t("salary")}
                disabled={!editMode}
                isRequired={editMode}
                isReadOnly={!editMode}
                labelPlacement="outside"
                aria-label="salary_user_form"
                defaultValue={editMode ? "" : " "}
                errorMessage={formState.errors.salary?.message || formState.errors.salary_type?.message}
              />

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
                items={employeeStatus ?? []}
                isLoading={employeeStatusLoading}
                errorMessage={formState.errors.status_id?.message}
                selectedKeys={employeeStatusLoading ? [] : [selectedValue + ""]}
                {...register("status_id", {
                  onChange: ({ target: { value } }) => {
                    setSelectedValue(value);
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
                disabled={!editMode}
                isRequired={editMode}
                isDisabled={!editMode}
                disallowEmptySelection
                label={t("nacionality")}
                labelPlacement="outside"
                items={nacionalityStatus ?? []}
                isLoading={nacionalityStatusLoading}
                errorMessage={formState.errors.nacionality_id?.message}
                selectedKeys={nacionalityStatusLoading ? [] : [selectedNacionality + ""]}
                {...register("nacionality_id", {
                  onChange: ({ target: { value } }) => {
                    setSelectedNacionality(value);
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
                disabled={!editMode}
                isRequired={editMode}
                isDisabled={!editMode}
                disallowEmptySelection
                labelPlacement="outside"
                label={t("employee_type")}
                items={employeeType ?? []}
                isLoading={employeeTypeLoading}
                errorMessage={formState.errors.employee_type_id?.message}
                selectedKeys={employeeTypeLoading ? [] : [selectedEmpType + ""]}
                {...register("employee_type_id", {
                  onChange: ({ target: { value } }) => {
                    setSelectedEmpType(value);
                    return value;
                  },
                })}
              >
                {(item) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
              </Select>
            </form>
          </CardBody>
        </Card>
      </section>
      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="Projects" title={t("projects")}>
          <DetailsEmployeesProjectsTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
        <Tab key="Payments" title={t("payments")}>
          <DetailsEmployeesPaymentsTable
            t={t}
            id={id}
            nav={nav}
            changeLang={changeLang}
            isDisabled={editMode || isLoading || isNew}
          />
        </Tab>
        <Tab key="Equipments" title={t("equipments")}>
          <DetailsEmployeesEquipmentsTable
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
