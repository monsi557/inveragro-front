import { Card, CardBody } from "@nextui-org/react";
import AreaChart from "../charts/Area";

import type { ReactNode } from "react";
import type { IStatsCardProps } from "@/types";

export default function ChartAreaCard({ title }: IStatsCardProps): ReactNode {
  return (
    <Card isPressable disableRipple className="border border-default" isBlurred>
      <CardBody>
        <div className="text-sm font-medium">{title}</div>
        <AreaChart />
      </CardBody>
    </Card>
  );
}
