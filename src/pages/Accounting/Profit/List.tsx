import { Key, ReactNode, useCallback, useMemo, useState } from "react";
import { Table, TableHeader, TableColumn, TableBody, TableRow, TableCell, Button, Select, SelectItem } from "@nextui-org/react";


import { commonPrice, printReport, useLang, useTablePagination } from "@/utils";

//import { useNavigate } from "react-router-dom";
import SelectMonth from "@/components/common/SelectMonth";
import SelectDay from "@/components/common/SelectDay";
import SelectYear from "@/components/common/SelectYear";
import { reportProfit } from "@/api/pucharshing";
import { useQuery } from "@tanstack/react-query";
import { getClientSelector } from "@/api/selector";
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
//import { useNavigate } from "react-router-dom";


export default function App() {


  // Internal State
  const [page, setPage] = useState(1);
  const [queryValue, setQueryValue] = useState({
    start_day: 1,
    start_mounth: 10,
    start_year: 1700,
    end_day: 1,
    end_mounth: 1,
    end_year: 3025,
    project_id: undefined,
    client_id: undefined
  });
  // Hooks
  ///const nav = useNavigate();
  const { t, } = useLang();

  // Internal State


  const [showingItems,] = useState(10);


  // Queryed Hooks
  const { flatData, refetch } = useTablePagination<any>({
    queryKey: ["ProfitCommonList", queryValue],
    queryCaller: (pageParam: number) => reportProfit(pageParam, queryValue),
  });


  // const { data: projects, isLoading: projectsLoading } = useQuery({
  //   queryKey: ["select-projectSelector"],
  //   queryFn: getProjecSelector,
  // });

  const { data: clients, isLoading: clientsLoading } = useQuery({
    queryKey: ["select-clientSelector"],
    queryFn: getClientSelector,
  });
  // Constants

  //const pages: number = Math.ceil(flatData.data.length / showingItems);

  // Functions

  function voidRefetch() {
    refetch();
    setPage(1);
  }


  // Memo Based Components
  const items = useMemo(() => {
    const base = (page - 1) * showingItems;
    return flatData.slice(base, base + showingItems);
  }, [page, flatData, showingItems]);

  let total = 0
  const elemets = (items.map((item) => {
    const nombreDelMes = format(new Date(2024, Number(item?.mounth), - 1, 1), 'MMMM', { locale: es });
    const toPrint = [item?.year, nombreDelMes, item?.totalpurchase ? commonPrice(Number(item?.totalpurchase)) : "", item?.totaldop ? commonPrice(Number(item?.totaldop)) : "", commonPrice(Number(item.total))]
    total = Number(item.total) + total
    return toPrint
  }))

  const changeFilter = (propiedad: any, value: any) => {
    // Crear un nuevo objeto con la misma estructura pero con los valores actualizados
    const payloadata = {
      ...queryValue,
      [propiedad]: value
    };
    setQueryValue(payloadata);
  }

  const renderCell = useCallback((item: any, columnKey: Key) => {
    console.log(columnKey)
    switch (columnKey) {
      case "Created_by":
        return <p className="text-center">{item[columnKey]?.first_name + " " + item[columnKey]?.last_name}</p>;

      case "Client":
        return <p className="text-center">{item[columnKey]?.name}</p>;

      case "Billing_type":
        return <p className="text-center">{item[columnKey]?.name}</p>;

      case "Payment_type":
        return <p className="text-center">{item[columnKey]?.name}</p>;

      case "invoice_date":
        // @ts-ignore
        return <p className="text-center"> {item[columnKey] ? new Date(item[columnKey]).toDateString() : ""}</p>;

      case "create_time":
        // @ts-ignore
        return <p className="text-center"> {item[columnKey] ? new Date(item[columnKey]).toDateString() : ""}</p>;

      case "mounth":
        // console.log(item[columnKey])
        const nombreDelMes = format(new Date(2024, Number(item?.mounth), - 1, 1), 'MMMM', { locale: es });
        return <p>{nombreDelMes}</p>

      case "totalpurchase":
        return <p>{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>

      case "totaldop":
        return <p>{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>

      case "total":
        return <p>{item[columnKey] ? commonPrice(item[columnKey]) : "0"}</p>

      default:
        return <p >{item[columnKey as keyof typeof item] as ReactNode}</p>;
    }
  }, []);

  //const projecto = queryValue?.project_id ? projects?.find((pj) => pj.id === Number(queryValue?.project_id)) : undefined
  const cliento = queryValue?.client_id ? clients?.find((pj: any) => pj.id === Number(queryValue?.client_id)) : undefined

  return (<>
    <div>
      <p className="text-xl font-medium leading-tight">{t("report_profit")}</p>

    </div>
    <br />
    <div >
      {/* <Select

        className=""
        variant="bordered"
        label={t("projects")}

        labelPlacement="outside"
        // errorMessage={formState.errors?.project_id?.message}
        items={projects ?? []}
        isLoading={projectsLoading}
        onChange={(e) => changeFilter("project_id", e.target.value)}
      // {...register("project_id", { onChange: ({ target: { value: v } }) => setSelectedProject(+v) })}
      // selectedKeys={[(projectId ?? 1).toString()]}
      >

        {(item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
      </Select> */}
      <Select

        className=""
        variant="bordered"
        label={t("client")}

        labelPlacement="outside"
        // errorMessage={formState.errors?.project_id?.message}
        items={clients ?? []}
        isLoading={clientsLoading}
        onChange={(e) => changeFilter("client_id", e.target.value)}
      // {...register("project_id", { onChange: ({ target: { value: v } }) => setSelectedProject(+v) })}
      // selectedKeys={[(projectId ?? 1).toString()]}
      >

        {(item: any) => <SelectItem key={item.id}>{t(item.name)}</SelectItem>}
      </Select>
      <section className="grid grid-cols-3 gap-3 my-3 ">
        <SelectDay label={t("start_day")} name="start_day" setValue={changeFilter} />
        <SelectMonth name="start_mounth" setValue={changeFilter} />
        <SelectYear name="start_year" setValue={changeFilter} />

      </section>
      <section className="grid grid-cols-3 gap-3 my-3 ">
        <SelectDay label={t("end_day")} name="end_day" setValue={changeFilter} />
        <SelectMonth name="end_mounth" setValue={changeFilter} />
        <SelectYear name="end_year" setValue={changeFilter} />

      </section>
    </div>
    <Button color="primary" onPress={voidRefetch} className="my-4 mr-4" variant="ghost"  >
      {t("search")}
    </Button>
    <Button color="success" onPress={() => printReport({ head: [[t("year"), t("month"), t("purcharsing"), t("sells"), t("total")]], body: elemets, client: cliento, total: total, name: 'Reporte_de_beneficio' })} className="my-4" variant="ghost">
      {t("print")}
    </Button>
    <Table
      aria-label="Example table with client side pagination"

    // bottomContent={
    //   <div className="flex w-full justify-center">
    //     <Pagination
    //       isCompact
    //       showControls
    //       showShadow
    //       color="secondary"
    //       page={page}
    //       total={pages}
    //       onChange={(page) => setPage(page)}
    //     />
    //   </div>
    // }
    // classNames={{
    //   wrapper: "min-h-[422px]",
    // }}
    >
      <TableHeader>
        <TableColumn key="year">{t("year")}</TableColumn>
        <TableColumn key="mounth">{t("month")}</TableColumn>
        <TableColumn key="totalpurchase">{t("purcharsing")}</TableColumn>
        <TableColumn key="totaldop">{t("sells")}</TableColumn>
        <TableColumn key="total">{t("total")}</TableColumn>
      </TableHeader>
      <TableBody items={items}>
        {(item) => (
          <TableRow key={item.key}>
            {(columnKey) => <TableCell>{renderCell(item, columnKey)}</TableCell>}
          </TableRow>
        )}
      </TableBody>
    </Table>
  </>
  );
}
