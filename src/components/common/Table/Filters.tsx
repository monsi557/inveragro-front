import { Badge, Button, Popover, PopoverContent, PopoverTrigger } from "@nextui-org/react";
import { FunnelSimple } from "@phosphor-icons/react";

import type { ReactNode } from "react";
import type { IPopOverFilterProps } from "@/types";

export default function PoppableFilters({ isFetching, children, areApplied }: IPopOverFilterProps): ReactNode {
  return (
    <Popover placement="bottom-start" backdrop="transparent" showArrow>
      <Badge placement="top-left" size="lg" color="primary" content={areApplied ? "" : undefined}>
        <PopoverTrigger>
          <Button isIconOnly isLoading={isFetching} color="primary" variant="ghost">
            <FunnelSimple size={20} />
          </Button>
        </PopoverTrigger>
      </Badge>
      <PopoverContent className="flex justify-start">{children}</PopoverContent>
    </Popover>
  );
}
