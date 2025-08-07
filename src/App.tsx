import { HeroUIProvider } from "@heroui/react";
import { RouteProvider } from "@/providers";

import type { ReactNode } from "react";

/** Base App full wrapper */
export default function App(): ReactNode {
  return (
    <HeroUIProvider>
      <RouteProvider />
    </HeroUIProvider>
  );
}
