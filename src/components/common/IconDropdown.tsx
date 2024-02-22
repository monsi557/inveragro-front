import { DropdownTrigger, DropdownMenu, DropdownItem, Dropdown, Button } from "@nextui-org/react";
import { DotsThreeOutline } from "@phosphor-icons/react";

import type { ISimpleIconDropDownProps } from "@/types";
import type { ReactElement } from "react";

export default function SimpleIconDropDown({ options }: ISimpleIconDropDownProps): ReactElement {
  return (
    <Dropdown backdrop="opaque">
      <DropdownTrigger>
        <Button variant="bordered" isIconOnly color="primary">
          <DotsThreeOutline size={18} />
        </Button>
      </DropdownTrigger>
      <DropdownMenu variant="bordered" aria-label="Dropdown menu with icons">
        {options.map(({ startIcon, pressAction, title }, k) => (
          <DropdownItem key={k} startContent={startIcon} onPress={pressAction} variant="bordered">
            {title}
          </DropdownItem>
        ))}
      </DropdownMenu>
    </Dropdown>
  );
}
