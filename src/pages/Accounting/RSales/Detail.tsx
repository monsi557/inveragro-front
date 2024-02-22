import { useActualContextID } from "@/utils";

import type { ReactNode } from "react";

export default function ContextDetailsPage(): ReactNode {
  // Hooks
  const { id: _, isNew } = useActualContextID();

  return <>deta{isNew}</>;
}
