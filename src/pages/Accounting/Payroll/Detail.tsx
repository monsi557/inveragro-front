//import { getUniquePayroll } from "@/api/payrolls";
import { createPayroll, getUniquePayroll } from "@/api/payrolls";
import { IsEditButton, SearchEmployee } from "@/components";
//import { useAppStore } from "@/configs";
import { TEmployee } from "@/types";
import { useActualContextID, useLang } from "@/utils";
import { Button, Card, CardBody, Input, Modal, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";

//import { useQuery } from "@tanstack/react-query";

import { useState, type ReactNode } from "react";
import { toast } from "sonner";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { t } = useLang();
  //const user = useAppStore((s) => s.user);

  const { isOpen, onOpenChange } = useDisclosure();

  const { id, isNew, nav } = useActualContextID();
  const [editMode, setEditMode] = useState(isNew);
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

  const [payload, setPayload] = useState({
    Hours_ammount: 0,
    extra_hours_unitary: 0,
    create_time: "",
    Payment_type: {
      name: "", id: 0
    }, 
    employee_id: 0
  })

  // Queryed Hooks
  const { data, isFetching } = useQuery({
    queryFn: () => getUniquePayroll(id),
    queryKey: [`Inventory-Profile-details`, id],
  });
console.log(data, isFetching)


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

  // Form Hook
  async function legalSave() {
    try {
      payload.employee_id = Number(employee.id)
      toast.promise(createPayroll(payload), {
        loading: t("loading"),
        error: () => {
          // setIsLoading(() => false);
          return t("err_cre_serv");
        },
        success: () => {
           nav("/Invoicing/List", { unstable_viewTransition: true });
          return t("dn_cre_serv");
        },
      });
    } catch (error) {
      // Los datos no son válidos, actualiza los errores

    }

  }


  return (
    <section className="text-foreground">
      <section className="flex justify-between gap-4 mb-2">
        <div className="flex gap-2 mt-2 font-bold">
          <p>{t("status")} :</p>
          <p className={editMode ? "text-green-500" : ""}>{editMode ? t("editing") : t("reading")}</p>
        </div>
        <div className="flex gap-2 ">
          {/* <PrintableInvoiceButton t={t} billData={{ ...invoiceData, content }} /> */}
          <IsEditButton
            t={t}
            is={editMode}
            isLoading={false}
            pressAction={editMode ? legalSave : macroClick}
          />
        </div>
      </section>
      <section className="grid grid-cols-2 gap-4 ">
        <Card isBlurred >
          <CardBody className="grid grid-cols-1">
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
                value={employee?.first_name + " " + employee?.last_name}
                label={t("name")}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
              />
              <Input
                readOnly
                value={employee.document}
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
                      value={employee.Document_Type?.id}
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
                value={employee.contract_date}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("contract_date")}
              />
              <Input
                readOnly
                value={employee.Salary_type?.name}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("billing_type")}
              />
              <Input
                readOnly
                value={String(employee.salary)}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("salary")}
              />
              <Input
                readOnly
                value={employee.Type?.name}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside"
                onValueChange={() => { }}
                label={t("employee_type")}
              />

            </div>
          </CardBody>
        </Card>
        <Card isBlurred >
          <CardBody className="grid grid-cols-1">
            <div className="flex justify-between">
              <p className="text-xl font-medium leading-tight">{t("payroll")}</p>

            </div>
            <div className="grid grid-cols-1 gap-2 md:grid-cols-1">
              <Input
                readOnly
                value={payload.Payment_type.name}
                variant="bordered"
                onChange={() => { }}
                label={t("payment_type")}
                labelPlacement="outside"
                onValueChange={() => { }}
                endContent={
                  <>
                    <label className="sr-only" htmlFor="doc_id_type">

                    </label>
                    <select


                      // value={payload.Payment_type.name}
                      onChange={(e) => {
                        onChagePayload("Payment_type", { name: "", id: e.target.value })
                      }}
                      className="border-0 rounded-md outline-none bg-background text-small"
                    >
                      <option key={1} value={1} label="Hora">
                        Hora
                      </option>
                      <option key={2} value={2}>
                        Mensual
                      </option>
                      <option key={3} value={3}>
                        Contrato
                      </option>
                    </select>
                  </>
                }
              />
              <Input
                type="number"
                value={String(payload.Hours_ammount)}
                label={t("hours_ammount")}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="inside"
                onValueChange={(e) => {
                  onChagePayload("Hours_ammount", e)
                }}
              />


              <Input
                value={String(payload.extra_hours_unitary)}
                variant="bordered"
                onChange={() => { }}
                labelPlacement="inside"
                onValueChange={(e) => { onChagePayload("extra_hours_unitary", e) }}
                label={t("extra_hours")}
              />
              <Input
                value={payload.create_time}
                type="date"
                variant="bordered"
                onChange={() => { }}
                labelPlacement="outside-left"
                onValueChange={(e) => { onChagePayload("create_time", e) }}
                label={t("payment_date")}
              />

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
