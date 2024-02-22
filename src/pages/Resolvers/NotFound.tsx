import { type To, useNavigate } from "react-router-dom";
import { Button } from "@nextui-org/react";
import { useLang } from "@/utils";

import type { ReactNode } from "react";

export default function Error404(): ReactNode {
  const { t } = useLang();
  const nav = useNavigate();

  function goBack() {
    nav(-1 as To, { unstable_viewTransition: true, preventScrollReset: true, replace: true });
  }

  return (
    <main className="flex flex-col items-center justify-center w-full h-screen bg-cover bg-404-image">
      <div className="fixed inset-0 bg-black bg-opacity-70" />
      <h1 className="z-40 font-extrabold tracking-widest text-white text-9xl">404</h1>
      <div className="absolute z-50 px-2 text-sm text-black bg-white border-black rounded-lg border-medium rotate-12">
        {t("pnf")}
      </div>
      <Button size="lg" variant="ghost" color="primary" className="text-lg" onPress={goBack}>
        {t("gbh")}
      </Button>
    </main>
  );
}
