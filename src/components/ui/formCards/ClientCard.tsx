import ClientSearchTable from "../tables/ClientSearchDataTable";
import { useState, useEffect, type ReactElement } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";
import {
  Card,
  Input,
  Modal,
  Button,
  CardBody,
  ModalHeader,
  ModalFooter,
  ModalContent,
  useDisclosure,
} from "@nextui-org/react";

import type { CommonSideCardProps, TClients } from "@/types";

export default function ClientSideCard({ t, dataCollectorFn, data }: CommonSideCardProps<TClients>): ReactElement {
  // Hooks
  const { isOpen, onOpenChange } = useDisclosure();

  // Input manager sampled status
  const [rnc, setRnc] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [direction, setDirection] = useState<string>("");
  const [document_type_id, setDocument_type_id] = useState<string>("");

  // Functions
  function rowHandleClick(incData?: TClients) {
    setName(() => (incData && incData.name ? incData.name : ""));
    setRnc(() => (incData && incData.document ? incData.document : ""));
    setDirection(() => (incData && incData.address ? incData.address : ""));
    setPhone(() => (incData && incData.phone_number ? incData.phone_number : ""));
    setDocument_type_id(() => (incData && incData.Document_Type ? incData.Document_Type.id + "" : ""));
    onOpenChange();
    dataCollectorFn && dataCollectorFn(incData);
  }

  useEffect(() => {
    if (data) {
      setName(() => data.name ?? "");
      setRnc(() => data.document ?? "");
      setDirection(() => data.address ?? "");
      setPhone(() => data.phone_number ?? "");
      setDocument_type_id(() => (data && data.Document_Type ? data.Document_Type.id + "" : ""));
    }
  }, [data]);

  return (
    <>
      <Card isBlurred className="border border-foreground">
        <CardBody className="grid grid-cols-1">
          <div className="flex justify-between">
            <p>{t("clie_data")}</p>
            <Button isIconOnly variant="bordered" onPress={onOpenChange}>
              <MagnifyingGlass size={20} />
            </Button>
          </div>
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            <Input
              value={name}
              label={t("name")}
              variant="bordered"
              onChange={() => {}}
              labelPlacement="outside"
              onValueChange={() => {}}
            />
            <Input
              value={rnc}
              variant="bordered"
              onChange={() => {}}
              label={t("client_doc")}
              labelPlacement="outside"
              onValueChange={() => {}}
              endContent={
                <>
                  <label className="sr-only" htmlFor="doc_id_type">
                    Document Id Type
                  </label>
                  <select
                    id="doc_id_type"
                    value={document_type_id}
                    onChange={({ target: { value } }) => setDocument_type_id(value)}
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
              value={phone}
              variant="bordered"
              onChange={() => {}}
              labelPlacement="outside"
              onValueChange={() => {}}
              label={t("phone_number")}
            />
            <Input
              value={direction}
              variant="bordered"
              onChange={() => {}}
              labelPlacement="outside"
              onValueChange={() => {}}
              label={t("comp_address")}
            />
          </div>
        </CardBody>
      </Card>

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
              <ClientSearchTable t={t} clickHandle={rowHandleClick} />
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
