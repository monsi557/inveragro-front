import { MagnifyingGlass, Trash } from "@phosphor-icons/react";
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

import type {  TSuppliers } from "@/types";
import SupplierSearchTable from "../tables/SupplierSearchDataTable";
import { ReactElement } from "react";

export default function SupplierSideCard({ t, formRef, handleSubmit, handleManifest, formClean, isNew, isLoading, supplier, setSupplier }: any): ReactElement {
    // Hooks
    const { isOpen, onOpenChange } = useDisclosure();

    // Input manager sampled status
   

    // Functions
    function rowHandleClick(incData?: TSuppliers) {
        setSupplier(incData)
        onOpenChange();
    }

    return (
        <>
            <Card isBlurred className="">
                <CardBody>
                    <div className="flex justify-between w-full gap-4">
                        <p className="mb-2 text-xl">{t("supl_data")}</p>
                        <Button isIconOnly variant="bordered" onPress={onOpenChange}>
                            <MagnifyingGlass size={20} />
                        </Button>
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
                        className="grid grid-cols-2 gap-4 pt-2 pb-2 md:grid-cols-4"
                    >
                        <Input
                            readOnly
                            size="lg"
                            type="text"
                            radius="md"
                            name="name"
                            value={supplier?.name}
                            variant="bordered"
                            label={t("supli_name")}
                            labelPlacement="outside"
                            aria-label="firstname_user_form"

                        // errorMessage={formState.errors.Supplier?.name?.message}
                        />

                        <Input
                            readOnly
                            size="lg"
                            radius="md"
                            type="email"
                            name="email"
                            value={supplier?.email}
                            variant="bordered"
                            labelPlacement="outside"
                            label={t("supli_email")}
                            aria-label="firstname_user_form"

                        //errorMessage={formState.errors.email?.message}
                        />
                        {/* <Select
                            label={t("select_currency")}
                            labelPlacement='inside'
                            className="w-full"
                            size="lg"
                            radius="md"
                            variant="bordered"
                            defaultSelectedKeys={supplier?.Document_Type?.id ? String(supplier?.Document_Type?.id) : "1"}>
                            <SelectItem key={1} value={1}>
                                CED
                            </SelectItem>
                            <SelectItem key={2} value={2}>
                                PASS
                            </SelectItem>

                            <SelectItem key={3} value={3}>
                                RNC
                            </SelectItem>
                        </Select> */}
                        <Input
                            readOnly
                            size="lg"
                            type="text"
                            radius="md"
                            name="document"
                            value={supplier?.document}
                            variant="bordered"

                            label={t("supli_doc")}
                            labelPlacement="outside"
                            aria-label="document_user_form"

                            // errorMessage={formState.errors.document?.message || formState.errors.document_type_id?.message}
                            endContent={
                                <>
                                    <label className="sr-only" htmlFor="doc_id_type">
                                        Document Id Type
                                    </label>
                                    <select
                                        id="doc_id_type"

                                        // {...register("document_type_id")}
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
                            type="tel"
                            radius="md"
                            maxLength={10}
                            value={supplier?.phone_number}
                            variant="bordered"
                            name="phone_number"

                            labelPlacement="outside"
                            label={t("phone_number")}
                            aria-label="firstname_user_form"

                            pattern="[0-1]{1}-[0-9]{3}-[0-9]{3}-[0-9]{4}"
                        //  errorMessage={formState.errors.phone_number?.message}
                        />

                        <Input
                            size="lg"
                            type="text"
                            radius="md"
                            value={supplier?.contact_name}
                            variant="bordered"
                            name="contact_name"

                            labelPlacement="outside"
                            label={t("contact_name")}
                            aria-label="firstname_user_form"

                        // errorMessage={formState.errors.contact_name?.message}
                        />

                        <Input
                            size="lg"
                            radius="md"
                            type="email"
                            value={supplier?.contact_email}
                            variant="bordered"
                            name="contact_email"

                            labelPlacement="outside"
                            label={t("contact_email")}
                            aria-label="firstname_user_form"

                        // errorMessage={formState.errors.contact_email?.message}
                        />

                        <Input
                            size="lg"
                            type="text"
                            radius="md"
                            value={supplier?.contact_phone}
                            variant="bordered"
                            name="contact_phone"
                            labelPlacement="outside"
                            label={t("contact_phone")}
                            aria-label="contact_phone_user_form"
                        // errorMessage={formState.errors.contact_phone?.message}
                        />
                    </form>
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
                            <SupplierSearchTable t={t} clickHandle={rowHandleClick} />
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
