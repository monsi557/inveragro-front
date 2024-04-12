import { type ReactNode, type MouseEvent, useRef, useState, useMemo } from "react";
import { Navigate, ScrollRestoration, useNavigate } from "react-router-dom";
import { filterUserSelect, removeCookie, useLang } from "@/utils";
import { useDisclosure } from "@nextui-org/react";
import { Sidebar, Navbar } from "./wrapping";
import { useAppStore } from "@/configs";

export default function PageWrapper({ children }: { children?: ReactNode }): ReactNode {
  // G-State / Hooks
  const nav = useNavigate();
  const { t, changeLang } = useLang();
  const { user, setUser } = useAppStore((s) => s);
  const { isOpen: SearchOpen, onOpenChange: searchOpenChange } = useDisclosure();

  // Local State
  const [isOpen, setIsOpen] = useState<boolean>(false);

  // Refs
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Functions
  function handleLogOut(): void {
    removeCookie(() => setUser(undefined));
    nav("/", { unstable_viewTransition: true });
  }

  function handleClose(e: MouseEvent): void {
    e.stopPropagation();
    setIsOpen((old) => {
      const currSb = sidebarRef.current;
      if (currSb) currSb.focus();
      return !old;
    });
  }

  function handleSoloOpen(): void {
    setIsOpen(() => true);
  }

  const menuOpts = useMemo(() => filterUserSelect(t, user), [changeLang]);


  return (
    <main className="flex h-screen overflow-hidden text-foreground">
      <Sidebar
        isOpen={isOpen}
        options={menuOpts}
        handle={handleClose}
        logOut={handleLogOut}
        onOpen={handleSoloOpen}
      />
      <section className="relative flex flex-col flex-1 w-full overflow-x-hidden overflow-y-auto">
        <Navbar
          t={t}
          user={user}
          sbOpen={isOpen}
          logOut={handleLogOut}
          isCMKOpen={SearchOpen}
          changeLang={changeLang}
          openChangeCMK={searchOpenChange}
          handleClose={(e) => handleClose(e as MouseEvent)}
        />
        <main className="w-full px-4 py-8 mx-auto sm:px-6 lg:px-8 max-w-9xl">{children}</main>
      </section>
      <ScrollRestoration />
      {!user && <Navigate to="/" replace />}
    </main>
  );
}
