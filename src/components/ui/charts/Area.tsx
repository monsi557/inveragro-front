import ResizableBox from "../../common/ResizableBox";
import { AxisOptions, Chart } from "react-charts";
import { type ReactNode, useMemo } from "react";
import { useDemoChartConfig } from "@/utils";

export default function AreaChart(): ReactNode {
  const { data } = useDemoChartConfig({
    series: 10,
    dataType: "time",
  });

  const primaryAxis = useMemo<AxisOptions<(typeof data)[number]["data"][number]>>(
    () => ({ getValue: (datum) => datum.primary as Date }),
    []
  );

  const secondaryAxes = useMemo<AxisOptions<(typeof data)[number]["data"][number]>[]>(
    () => [{ getValue: (datum) => datum.secondary, stacked: true }],
    []
  );

  return (
    <ResizableBox>
      <Chart
        options={{
          data,
          primaryAxis,
          secondaryAxes,
        }}
        className="text-foreground"
      />
    </ResizableBox>
  );
}
