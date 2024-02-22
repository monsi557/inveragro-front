import { Button, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Badge } from "@nextui-org/react";
import { DropdownIconClasses } from "@/utils";
import { Bell } from "@phosphor-icons/react";

import type { ReactElement } from "react";

export default function Notifications({ ammount = 0 }: { ammount?: number }): ReactElement {
  const acutalNotf: number | string = ammount > 10 ? "10+" : ammount;

  return (
    <Dropdown placement="bottom" backdrop="opaque" showArrow closeOnSelect={false}>
      <Badge content={acutalNotf} placement="top-left" size={ammount >= 10 ? "sm" : "lg"} color="primary">
        <DropdownTrigger>
          <Button size="sm" radius="full" isIconOnly variant="ghost">
            <Bell size={20} />
          </Button>
        </DropdownTrigger>
      </Badge>
      <DropdownMenu aria-label="Profile Actions" variant="solid">
        <DropdownItem
          key="new"
          className="border"
          description="Create a new file"
          startContent={<Bell className={DropdownIconClasses} />}
        >
          Example notification
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}
