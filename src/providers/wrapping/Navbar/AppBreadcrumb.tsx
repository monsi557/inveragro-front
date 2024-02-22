import { BreadcrumbItem, Breadcrumbs } from "@nextui-org/react";
import { type ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { capitalize, useLang } from "@/utils";

export default function AppBreadcrumb(): ReactNode {
  // Hooks
  const { t } = useLang();
  const { pathname } = useLocation();

  // State
  const [actualPathname, setActualPathname] = useState<Array<string>>([]);

  useEffect(() => {
    const splittedData = pathname.toLowerCase().split("/");
    splittedData[0] = "Home";
    if (splittedData.length > 2) splittedData[2] = splittedData[2].includes("%") ? "Profile" : "List";
    else splittedData.pop();
    setActualPathname(splittedData);
  }, [pathname]);

  return (
    <Breadcrumbs size="md" className="pt-2 transition-transform" separator="/">
      {actualPathname.map((x, i) => (
        <BreadcrumbItem key={i}>
          <Link to={`/${capitalize(x)}`}>{t(x)}</Link>
        </BreadcrumbItem>
      ))}
    </Breadcrumbs>
  );
}
