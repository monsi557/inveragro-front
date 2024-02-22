import { NextUIProvider } from "@nextui-org/react";
import { RouteProvider } from "@/providers";

import type { ReactNode } from "react";

/** Base App full wrapper */
export default function App(): ReactNode {
  return (
    <NextUIProvider>
      <RouteProvider />
    </NextUIProvider>
  );
}
