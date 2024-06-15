//import { getUniquePayroll } from "@/api/payrolls";
import { createPayroll, getUniquePayroll, updatePayroll } from "@/api/payrolls";
import { IsEditButton, SearchEmployee } from "@/components";
//import { useAppStore } from "@/configs";
import { TEmployee, TPayrolls } from "@/types";
import { commonPrice, useActualContextID, useLang } from "@/utils";
import { Button, Card, CardBody, CardHeader, Checkbox, Input, Modal, ModalContent, ModalFooter, ModalHeader, Select, SelectItem, useDisclosure } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { DatePicker } from "@nextui-org/react";
import { DateValue, parseDate } from "@internationalized/date";



//import { useQuery } from "@tanstack/react-query";

import { useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";
import CommonPrintableComponent from "@/components/ui/printables/Payroll";
import { getProjecSelector } from "@/api/selector";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t } = useLang();
  //const user = useAppStore((s) => s.user);


  const { isOpen, onOpenChange } = useDisclosure();
  // @ts-ignore
  const [errors, setErrors] = useState<object>([])
  const { id, isNew, nav } = useActualContextID();
  const [editMode, setEditMode] = useState(isNew);
  const [withDiscounts, setWithDiscounts] = useState(false)
  const [extraHour, setExtraHour] = useState(0)
  const [extraHour35, setExtraHour35] = useState(0)
  const [typecalc, setTypeCalc] = useState(false)
  const [selectProjects, setSelectedProject] = useState<Set<number>>(new Set([]));
  const [date, setDate] = useState<DateValue>(parseDate("2024-04-04"));
  const [employee, setEmployee] = useState<TEmployee>({
    id: 0,
    salary: 0,
    document: '',
    last_name: '',
    first_name: '',
    contract_date: '',
    Type: { id: 0, name: '' },
    Salary_type: { id: 0, name: '' },
    Nacionality: { id: 0, name: '' },
    Document_Type: { id: 1, name: '' },
    phone_number: ""
  })

  const [payload, setPayload] = useState<TPayrolls>({
    ammount: 1,
    Hours_ammount: 0,
    extra_hours_percentual: 0,
    extra_hours_unitary: 0,
    total_payment_ammount: 0,
    income_tax: 0,
    fortnightly_advance: 0,
    other_disconts: 0,
    discounts: 0,
    create_time: "",
    Payment_type: {
      name: "", id: 0
    },
    payment_type_id: 1,
    employee_id: 0,
    ars: 0,
    afp: 0,
    total_income: 0,
  })

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryFn: () => getUniquePayroll(id),
    queryKey: [`Inventory-Profile-details`, id],
  });

  const { data: projects, isLoading: projectsLoading } = useQuery({
    queryKey: ["select-projectSelector"],
    queryFn: getProjecSelector,
  });
  //const [isLoading, setIsLoading] = useState(isFetching);

  function macroClick() {

    if (!editMode) {
      setEditMode((old) => !old);
      return;
    }

  }

  function dataCollectingFN(data: TEmployee) {
    setEmployee(data)
  }

  // const onChageEmployee = (propiedad: any, value: any) => {
  //   // Crear un nuevo objeto con la misma estructura pero con los valores actualizados
  //   const employeedata = {
  //     ...employee,
  //     [propiedad]: value
  //   };

  //   // Actualizar el estado de los costos indirectos con el nuevo objeto creado
  //   setEmployee(employeedata);

  // };

  const onChagePayload = (propiedad: any, value: any) => {
    // Crear un nuevo objeto con la misma estructura pero con los valores actualizados
    const payloadata = {
      ...payload,
      [propiedad]: value
    };
    setPayload(payloadata);

  };

  useEffect(() => {
    let salary = employee?.salary ? employee?.salary : 1
    let days = 1

    if (employee?.Salary_type?.id === 1) {
      days = 10
    }

    if (employee?.Salary_type?.id === 2) {
      days = 23.83
    }

    if (employee?.Salary_type?.id === 3) {
      days = 11.91
    }

    if (employee?.Salary_type?.id === 4) {
      days = 5.5
    }

    const dailySalary = Number(salary) / days
    const salaryHour = dailySalary / 9  //incluir input para especificar cantidad de hora
    const extra_hours_unitary = extraHour > 0 ? salaryHour * extraHour : 0
    const extra_hours_percentual = extraHour35 > 0 ? salaryHour * extraHour35 * 1.35 : 0
    const total_income = Number(salary) * (payload.ammount ? Number(payload.ammount) : 0) + extra_hours_percentual + extra_hours_unitary
    const afp = !typecalc ? Number(salary) * 0.0287 : Number(total_income) * 0.0287
    const ars = !typecalc ? Number(salary) * 0.0304 : Number(total_income) * 0.0304

    const monthlySalary = !typecalc ? (Number(salary) - afp - ars) : (Number(total_income) - afp - ars)
    const salarynetYear = monthlySalary * 12


    let income_tax = 0

    if (salarynetYear >= 416220 && salarynetYear <= 624329) {
      const porcentage = 0.15
      const scala = 416220
      const exedente = salarynetYear - scala
      const calc = exedente * porcentage
      const sum = calc + 0

      income_tax = sum / 12
    }

    if (salarynetYear >= 624329.01 && salarynetYear <= 867123) {
      const porcentage = 0.20
      const scala = 624329.01
      const exedente = salarynetYear - scala
      const calc = exedente * porcentage
      const sum = calc + 31216

      income_tax = sum / 12
    }

    if (salarynetYear >= 867123) {
      const porcentage = 0.25
      const scala = 867123
      const exedente = salarynetYear - scala
      const calc = exedente * porcentage
      const sum = calc + 79776

      income_tax = sum / 12
    }


    const discounts = income_tax + Number(payload.ars) + Number(payload.afp) + (payload?.fortnightly_advance ? Number(payload.fortnightly_advance) : 0) + (payload?.other_disconts ? Number(payload.other_disconts) : 0)


    setPayload((old) => ({
      ...old,
      afp: afp,
      ars: ars,
      extra_hours_unitary: extra_hours_unitary,
      extra_hours_percentual: extra_hours_percentual,
      total_income: total_income,
      income_tax: income_tax,
      discounts: discounts,
      total_payment_ammount: withDiscounts === true ? total_income - discounts : total_income
    })); //  let hour100 = Number(employee.salary) * payload.extra_hours_percentual * 0.99

  }, [extraHour, extraHour35, payload.ammount, payload.extra_hours_percentual, payload.extra_hours_unitary, payload.ars, payload.afp, payload.income_tax, payload.fortnightly_advance, payload.other_disconts, employee, withDiscounts, typecalc])



  // Form Hook

  async function legalSave() {

    try {
      payload.employee_id = Number(employee.id)
      payload.payment_type_id = employee?.Salary_type?.id !== undefined ? Number(employee.Salary_type.id) : 1
      payload.with_disconts = withDiscounts

      //@ts-ignore
      payload.project_id = selectProjects?.currentKey ? String(selectProjects?.currentKey) : undefined
      //@ts-ignore
      payload.date = date.toDate().toISOString()
      if (isNew) {
        toast.promise(createPayroll(payload), {
          // loading: t("loading"),
          error: (e) => {
            // setIsLoading(() => false);
            console.log(e)
            return t(e?.message);
          },
          success: () => {
            nav("/Accounting/Payroll", { unstable_viewTransition: true });
            return t("dn_cre_serv");
          },
        });
      } else {
        toast.promise(updatePayroll(payload, data.id), {
          // loading: t("loading"),
          error: (e) => {
            // setIsLoading(() => false);
            console.log(e)
            return t(e?.message);
          },
          success: () => {
            nav("/Accounting/Payroll", { unstable_viewTransition: true });
            return t("dn_cre_serv");
          },
        });
      }

    } catch (error) {
      // Los datos no son válidos, actualiza los errores
      if (error instanceof z.ZodError) {
        console.log(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}))
        setErrors(error.errors.reduce((acc, curr) => ({ ...acc, [curr.path[0]]: curr.message }), {}));
      }
    }

  }

  useEffect(() => {
    if (data && !isFetching) {
      console.log(data) // data is the unique payroll
      setPayload((old) => ({
        ...old,
        ammount: data.ammount,
        Hours_ammount: data.Hours_ammount ? data.Hours_ammount : 0,
        extra_hours_percentual: data.extra_hours_percentual ? data.extra_hours_percentual : 0,
        extra_hours_unitary: data.extra_hours_unitary ? data.extra_hours_unitary : 0,
        total_payment_ammount: data.total_payment_ammount,
        income_tax: data.income_tax,
        fortnightly_advance: data.fortnightly_advance,
        otrer_disconts: data.otrer_disconts,
        discounts: data.discounts,
        payment_type_id: data.payment_type_id,
        ars: data?.ars,
        afp: data?.afp,
      }))
      setExtraHour(data?.extra_hours_unitary ? data?.extra_hours_unitary.t : 0)
      setExtraHour35(data?.extra_hours_percentual ? data?.extra_hours_percentual : 0)
      setEmployee(data.Employee)
      setWithDiscounts(withDiscounts !== undefined ? data?.with_disconts : false)
      setSelectedProject(new Set([data?.project_id]))
      setDate(data.date ? parseDate(data.date.slice(0, 10)) : parseDate("2024-04-04"))

    }
  }, [data, isFetching])

  return (
    <section className="text-foreground">
      <p className="text-xl font-medium leading-tight">{t("payroll")}</p>
      <br />
      <section className="flex justify-between gap-4 mb-2">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} :</p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <div className="flex gap-2 ">
          {/* <PrintableInvoiceButton t={t} billData={{ ...invoiceData, content }} /> */}

          <CommonPrintableComponent t={t} employee={employee} payload={payload} date={date?.day + "-" + date?.month + "-" + date?.year} />
          <IsEditButton
            t={t}
            is={editMode}
            isLoading={false}
            pressAction={editMode ? legalSave : macroClick}
          />
        </div>
      </section>
      <section className="grid grid-cols-1 gap-4">
        <div className="flex gap-3 flex-wrap">

          <div>
            {/* <label className="text-xl font-medium">{t("date")}</label> */}
            <DatePicker className="max-w-[284px] bg-white" labelPlacement="outside" variant="bordered" value={date} onChange={setDate} label={t("date")} />
          </div>
          <Select
            size="md"
            radius="md"
            variant="bordered"
            disabled={!editMode}
            label={t("projects")}
            placeholder={t("projects")}
            selectedKeys={selectProjects}
            className="max-w-xs"
            // @ts-ignore
            onSelectionChange={setSelectedProject}
            isRequired={editMode}
            isDisabled={!editMode}

            labelPlacement="outside"

          >
            {!projectsLoading && projects ? projects.map((project: any) => (
              <SelectItem key={project.id} value={project.value}>
                {project.name}
              </SelectItem>
            )) : <SelectItem key={"1"}>
            </SelectItem>}
          </Select>
        </div>
        <p className="text-default-500 text-sm">

        </p>
        <Card isBlurred >

          <CardBody className="grid grid-cols-1 ">
            <div className="flex justify-between">
              <p className="text-xl font-medium leading-tight">{t("emp_data")}</p>
              <SearchEmployee t={t} dataCollectorFn={dataCollectingFN} setInvoiceData={() => { }} invoiceData={[]} errors={undefined} />

              {/* <Button isIconOnly variant="bordered" onPress={onOpenChange}>
                <MagnifyingGlass size={20} />
              </Button> */}
            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <Input
                readOnly
                value={employee ? employee?.first_name + " " + employee?.last_name : ""}
                label={t("name")}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
              />
              <Input
                readOnly
                value={employee?.document}
                variant="bordered"
                onChange={() => { }}
                label={t("emp_doc")}
                labelPlacement="outside"
                onValueChange={() => { }}
                endContent={
                  <>
                    <label className="sr-only" htmlFor="doc_id_type">
                      Document Id Type
                    </label>
                    <select
                      disabled
                      id="doc_id_type"
                      value={employee?.Document_Type?.id}
                      onChange={({ target: { value } }) => console.log(value)}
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

              {/* <Input
               
                value={employee.phone_number}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={(e)=> { }}
                label={t("phone_number")}
              />
              <Input
                readOnly
                // value={direction}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("emp_address")}
              /> */}
              <Input
                readOnly
                value={employee?.contract_date}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("contract_date")}
              />


            </div>
          </CardBody>
        </Card>

      </section>
      <section className="grid grid-cols-1 gap-2 md:grid-cols-2 mt-4">
        <Card isBlurred >
          <CardHeader className="flex justify-between px-4 ">
            <h4 className="text-xl font-medium leading-tight">{t("income")}</h4>
          </CardHeader>
          <CardBody className="grid grid-cols-1">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-1">


              <Input
                readOnly
                value={employee?.Type?.name}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("employee_type")}
              />

              <Input
                readOnly
                value={employee?.Salary_type?.name ? t(employee?.Salary_type?.name) : (employee?.Salary_type?.name)}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("billing_type")}
              />
              <Input
                type="number"
                value={String(payload?.ammount)}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={(e) => {
                  return (
                    onChagePayload("ammount", e)
                  )
                }}
                label={t("amount")}
              />
              <Input
                readOnly
                value={employee?.salary ? String(employee?.salary) : "0"}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("salary")}
              />

              <Input
                value={String(extraHour)}
                type="number"
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={(e) => { setExtraHour(Number(e)) }}
                label={t("unitary_hours")}
              />

              <p>{String(Number(payload.extra_hours_unitary).toFixed(2))}</p>


              <Input
                value={String(extraHour35)}
                type="number"
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={(e) => { setExtraHour35(Number(e)) }}
                label={t("percental_hours")}
              />

              <p>{String(Number(payload.extra_hours_percentual).toFixed(2))}</p>
              <Input
                readOnly
                value={String(Number(payload?.total_income).toFixed(2))}
                type="number"
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={(e) => { onChagePayload("total_income", e) }}
                label={t("total_income")}
              />


            </div>
          </CardBody>
        </Card>
        <Card isBlurred>
          <CardHeader className="flex justify-between px-4 ">

            <h4 className="text-xl font-medium leading-tight">{t("discounts")}</h4>
            <div className="flex justify-between">
              <Checkbox isSelected={typecalc} onValueChange={setTypeCalc}>

              </Checkbox>
              <p className="text-xs">seleccione la casilla si desea calcular <br /> el ISR en base al total de ingresos</p>
            </div>


          </CardHeader>

          <CardBody className="justify-start gap-4 md:col-end-2">
            <div className="flex justify-between" dir="ltr">
              <label>{t("Descuentos")}</label>
              <div className="flex justify-between">
                <Checkbox isSelected={withDiscounts} onValueChange={setWithDiscounts}>

                </Checkbox>
                <p className="text-xs">seleccione la casilla si desea restar <br />los descuentos al total neto a pagar</p>
              </div>
            </div>

            {/* <div className="grid grid-cols-2" dir="ltr">
              <label>{t("date")}</label>
              <DatePicker className="max-w-[284px]" variant="bordered" value={value} onChange={setValue} />
              <p className="text-default-500 text-sm">
                Selected date: {value ? formatter.format(value.toDate(getLocalTimeZone())) : "--"}
              </p>
            </div> */}
            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("income_tax")}</label>
              <Input readOnly value={payload?.income_tax ? String(Number(payload?.income_tax).toFixed(2)) : "0"} dir="rtl" labelPlacement="outside" variant="bordered"
              //   onValueChange={(e) => { onChagePayload("income_tax", e) }}
              />
            </div>

            <div className="grid grid-cols-2 alight-center" dir="ltr">
              <label className="col-span-1">{t("ARS")}</label>
              <Input
                readOnly
                dir="rtl"
                max={100}
                type="number"
                defaultValue={""}
                variant="bordered"
                value={String(Number(payload.ars).toFixed(2))}
                labelPlacement="outside"
                onValueChange={(e) => { onChagePayload("ars", e) }}
              />
            </div>

            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("AFP")}</label>
              <Input type="number" value={String(Number(payload?.afp).toFixed(2))} dir="rtl" labelPlacement="outside" variant="bordered"
                onValueChange={(e) => { onChagePayload("afp", e) }}
              />
            </div>

            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("fortnightly_advance")}</label>
              <Input type="number" value={String(Number(payload?.fortnightly_advance))} dir="rtl" labelPlacement="outside" variant="bordered"
                onValueChange={(e) => { onChagePayload("fortnightly_advance", e) }}
              />
            </div>

            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("Other_discounts")}</label>
              <Input type="number" value={String(payload?.other_disconts)} dir="rtl" labelPlacement="outside" variant="bordered"
                onValueChange={(e) => { onChagePayload("other_disconts", e) }}

              />
            </div>

            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("total_discount")}</label>
              <Input readOnly value={payload?.discounts ? String(Number(payload?.discounts).toFixed(2)) : "0"} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>



            <div className="grid grid-cols-2" dir="ltr">
              <label>{t("net_payable")}</label>
              <Input readOnly value={payload.total_payment_ammount ? String(commonPrice(Number(payload.total_payment_ammount).toFixed(2))) : "0"} dir="rtl" labelPlacement="outside" variant="bordered" />
            </div>
          </CardBody>
        </Card>
      </section>
      <Modal
        size="2xl"
        isOpen={isOpen}
        hideCloseButton
        backdrop="blur"
        placement="auto"
        onOpenChange={onOpenChange}
      >
        <ModalContent>
          {(onClose) => (
            <>
              <ModalHeader className="flex flex-row items-center gap-2 rounded-t-lg">
                <p className="flex gap-2 capitalize">{t("search_client")}</p>
              </ModalHeader>
              {/* <ClientSearchTable t={t} clickHandle={rowHandleClick} /> */}
              <SearchEmployee t={t} dataCollectorFn={dataCollectingFN} setInvoiceData={() => { }} invoiceData={[]} errors={undefined} />
              <ModalFooter>
                <Button color="danger" variant="flat" onPress={onClose}>
                  {t("cancel")}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </section>
  );
}
