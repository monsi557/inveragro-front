import { FloppyDiskBack, PencilSimpleLine } from "@phosphor-icons/react";
import { Button } from "@nextui-org/react";

import type { ReactNode } from "react";
import type { IEditButtonProps } from "@/types";

export default function IsEditButton({ t, is, pressAction, isLoading }: IEditButtonProps): ReactNode {
  return (
    <Button
      size="md"
      variant="ghost"
      onPress={pressAction}
      isLoading={isLoading}
      isDisabled={isLoading}
      color={is ? "success" : "primary"}
      endContent={is ? <FloppyDiskBack size={20} /> : <PencilSimpleLine size={20} />}
    >
      {is ? t("save") : t("edit")}
    </Button>
  );
}
