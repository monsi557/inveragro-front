import { Outlet } from "react-router-dom";
import { AppWrapper } from "@/providers";

import type { ReactNode } from "react";

export default function RootPage(): ReactNode {
  return (
    <AppWrapper>
      <Outlet />
    </AppWrapper>
  );
}
