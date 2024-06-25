import { getDashboardStadistics } from "@/api/dashboard";
import { ArrowsClockwise } from "@phosphor-icons/react";
import { StatsCard } from "@/components";
import { Button, Tab, Tabs } from "@nextui-org/react";
import { useQuery } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { commonPrice, useLang } from "@/utils";
import { AppWrapper } from "@/providers";
import AdminDOPSTable from "@/components/common/Table/AdminDOPSTable";
import AdminUSDSTable from "@/components/common/Table/AdminUSDSTable";
import { useNavigate } from "react-router-dom";

export default function HomePage(): ReactNode {
  const { t } = useLang();
  const nav = useNavigate();
  const [selectedTime, setSelectedItem] = useState<any>("All");

  // Query-Hook
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["AdminDashboardInitialData"],
    queryFn: () => getDashboardStadistics(),
  });

  return (
    <AppWrapper>
      <section className="flex justify-between">
        <Tabs
          size="md"
          variant="bordered"
          isDisabled={isLoading}
          selectedKey={selectedTime}
          onSelectionChange={setSelectedItem}
        >
          <Tab title={t("t24")} key="24H" />
          <Tab title={t("t7d")} key="7D" />
          <Tab title={t("t30d")} key="30D" />
          <Tab title={t("t12m")} key="12M" />
          <Tab title={t("talltime")} key="All" />
        </Tabs>
        <div className="flex gap-2">
          <Button variant="bordered" color="default" onPress={() => refetch()} isLoading={isLoading}>
            {!isLoading && (
              <>
                {t("refresh")}
                <ArrowsClockwise size={20} />
              </>
            )}
          </Button>
        </div>
      </section>
      <section className="grid grid-cols-1 gap-4 py-4 md:grid-cols-4">
        <StatsCard
          onClick={() => nav(`/Invoicing/List`, {
            unstable_viewTransition: true,
            preventScrollReset: true,
          })}
          icon="money"
          title={t("ttrevUSD")}
          isLoading={isLoading}
          note={t("ttrevUSDdesc")}
          ammount={commonPrice(data?.totalUSDAmmount?._sum.total_ammount ?? "")}
        />
        <StatsCard
          onClick={() => nav(`/Invoicing/List`, {
            unstable_viewTransition: true,
            preventScrollReset: true,
          })}
          icon="money"
          title={t("ttrevDOP")}
          note={t("ttrevnDOP")}
          isLoading={isLoading}
          ammount={commonPrice(data?.totalDOPAmmount?._sum.total_ammount ?? "")}
        />
        <StatsCard
          onClick={() => nav(`/Pucharshing/List`, {
            unstable_viewTransition: true,
            preventScrollReset: true,
          })}
          icon="money"
          title={t("ttspenses") + " "+ "en"+ " "+ "Pesos"}
          note={t("ttspensesall")}
          isLoading={isLoading}
          ammount={commonPrice(data?.totalspenses?._sum.total ?? "")}
        />

        <StatsCard
          onClick={() => nav(`/Pucharshing/List`, {
            unstable_viewTransition: true,
            preventScrollReset: true,
          })}
          icon="money"
          title={t("ttspenses") + " "+ "en"+ " "+ "Dolares"}
          note={t("ttspensesall")}
          isLoading={isLoading}
          ammount={commonPrice(data?.totalspensesUS?._sum.total ?? "")}
        />
          {/* <StatsCard
          onClick={() => nav(`/Settings/Employee`, {
            unstable_viewTransition: true,
            preventScrollReset: true,
          })}
          icon="User"
          title={t("ttempl")}
          note={t("ttempldesc")}
          isLoading={isLoading}
          ammount={data?.totalActiveEmployees ?? ""}
        />
        <StatsCard
          onClick={() => nav(`/Projects/List`, {
            unstable_viewTransition: true,
            preventScrollReset: true,
          })}
          icon="Proyects"
          title={t("ttpro")}
          note={t("ttprodesc")}
          isLoading={isLoading}
          ammount={data?.totalProjects ?? ""}
        /> */}
      </section>

      <Tabs aria-label="Options" className="mt-4 border-foreground" variant="bordered">
        <Tab key="DOP" title={t("dop")}>
          <AdminDOPSTable t={t} nav={nav} />
        </Tab>
        <Tab key="USD" title={t("usd")}>
          <AdminUSDSTable t={t} nav={nav} />
        </Tab>
      </Tabs>
    </AppWrapper>
  );
}
