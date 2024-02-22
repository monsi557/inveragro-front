import { createJSONStorage, persist } from "zustand/middleware";
import { create } from "zustand";

import type { IDefaultStorage } from "@/types";

/**
 * App Global Storage for managing user and role
 */
const useAppStore = create(
  persist<IDefaultStorage>(
    (set) => ({
      user: undefined,
      setUser: (user) => set((old) => ({ ...old, user })),
      setSome: (newVal) => set((old) => ({ ...old, some: newVal })),
    }),
    {
      name: "RYNCS_AD_STORE",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);

export default useAppStore;
