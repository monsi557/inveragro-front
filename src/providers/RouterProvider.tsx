import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { RouterProvider, createHashRouter } from "react-router-dom";
import ThemeProvider from "./ThemeProvider.tsx";
import { filterAppRoutes } from "@/utils";
import { useAppStore } from "@/configs";
import { Toaster } from "sonner";

import type { ReactNode } from "react";

export default function AppRouter(): ReactNode {
  // Global Storage Access
  const { user } = useAppStore((s) => s);

  // Filtered Routes
  const filteredRoutes = filterAppRoutes(user);
  console.log(filteredRoutes);

  // Router
  const router = createHashRouter(filteredRoutes);

  // React Query Config
  const qClient = new QueryClient({
    defaultOptions: { queries: { refetchInterval: 1800000, refetchOnWindowFocus: false, retryDelay: 15000 } },
  });

  return (
    <ThemeProvider>
      <QueryClientProvider client={qClient}>
        <RouterProvider router={router} />
      </QueryClientProvider>
      <Toaster position="bottom-right" closeButton richColors />
    </ThemeProvider>
  );
}
