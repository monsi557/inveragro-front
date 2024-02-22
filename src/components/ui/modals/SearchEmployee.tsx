import { Button, Modal, ModalContent, ModalFooter, ModalHeader, useDisclosure } from "@nextui-org/react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import { type ReactElement } from "react";

import type { CommonSideCardProps, TEmployee } from "@/types";
import EmployeeSearchTable from "../tables/EmployeeSearchDataTable";

export default function SearchEmployee({ t, dataCollectorFn }: CommonSideCardProps<TEmployee>): ReactElement {
  // Hooks
  const { isOpen, onOpenChange } = useDisclosure();

  function getData(incData: TEmployee) {
    dataCollectorFn && dataCollectorFn(incData);
    onOpenChange();
  }

  return (
    <>
      <Button isIconOnly variant="light" onPress={onOpenChange}>
        <MagnifyingGlass size={20} />
      </Button>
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
                <p className="flex gap-2 capitalize">{t("search_employee")}</p>
              </ModalHeader>
              <EmployeeSearchTable t={t} clickHandle={getData} />
              <ModalFooter>
                <Button color="danger" variant="flat" onPress={onClose}>
                  {t("cancel")}
                </Button>
              </ModalFooter>
            </>
          )}
        </ModalContent>
      </Modal>
    </>
  );
}
