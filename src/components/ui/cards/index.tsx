import { Card, CardBody, Spinner } from "@nextui-org/react";
import IconSetter from "@/components/common/IconSetter";

import type { ReactElement } from "react";
import type { IStatsCardProps } from "@/types";

export default function StatsCard({ title, ammount, note, icon, isLoading, onClick }: IStatsCardProps): ReactElement {
  return (
    <Card isPressable disableRipple className="border border-default" isBlurred onClick={onClick}>
      <CardBody>
        <div className="text-sm font-medium">{title}</div>
        <div className="flex gap-4 py-2 text-2xl font-bold">
          <div className="pt-1">
            <IconSetter iN={icon} size={24} />
          </div>
          {isLoading || ammount === "" ? <Spinner color="primary" size="sm" /> : ammount}
        </div>
        <p className="text-xs">{note}</p>
      </CardBody>
    </Card>
  );
}
