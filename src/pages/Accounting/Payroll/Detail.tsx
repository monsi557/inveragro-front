import { useActualContextID, useLang } from "@/utils";

import type { ReactNode } from "react";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const {} = useLang();
  const { id: _, isNew, nav: _1 } = useActualContextID();

  return <>deta{isNew}</>;
}
