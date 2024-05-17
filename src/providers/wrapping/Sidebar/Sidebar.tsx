import { useRef, useState, useEffect, type ReactElement } from "react";
import MobileSidebar from "./MobileSidebar.tsx";
import SidebarItem from "./SidebarItem.tsx";
import { NavLink } from "react-router-dom";
// @ts-ignore
import { Image } from "@nextui-org/react";

import type { ISidebarProps } from "@/types";

export default function Sidebar({ isOpen, handle, options = [], onOpen }: ISidebarProps): ReactElement {
  const sidebar = useRef<HTMLDivElement>(null);

  const [lastClickedChip, setLastClickedChip] = useState<number>(0);

  // Functions
  function handleChipClick(n: number) {
    setLastClickedChip((old) => (old === n ? 0 : n));
    onOpen && onOpen();
  }

  function clickOutsideHandler(e: MouseEvent) {
    const noded = e.target as Node;
    if (!sidebar.current) return;
    if (!isOpen || sidebar.current.contains(noded) || sidebar.current.contains(noded)) return;
    handle && handle(e);
  }

  function escKeyHandler({ key }: KeyboardEvent) {
    if (isOpen && key === "Escape") handle && handle();
  }

  // close on click outside
  useEffect(() => {
    document.addEventListener("click", clickOutsideHandler);
    return () => document.removeEventListener("click", clickOutsideHandler);
  });

  // close if the esc key is pressed
  useEffect(() => {
    document.addEventListener("keydown", escKeyHandler);
    return () => document.removeEventListener("keydown", escKeyHandler);
  });

  return (
    <>
      <aside
        ref={sidebar}
        className={`${
          isOpen ? "w-64" : "w-16"
        } overflow-y-auto no-scrollbar mb-5 border-r border-foreground hidden md:block`}
      >
        <nav className="flex flex-col h-full shadow-sm">
          <div className="flex items-center justify-center p-4  border-b border-foreground">
            <NavLink end to="/Home" className="flex" replace unstable_viewTransition>
              <Image
                width={80}
                height={50}
                loading="lazy"
                alt="App Image"
                src="/statics/logos/accounting.png"
                className="overflow-hidden transition-all"
              />
            </NavLink>
          </div>

          <ul className="flex-1 px-2 ">
            {options.map(({ icon, title, route, childs }, k) => (
              <SidebarItem
                key={k}
                icon={icon}
                text={title}
                route={route}
                childs={childs}
                isOpen={isOpen}
                lastOpened={k === lastClickedChip}
                handleChipClick={() => handleChipClick(k)}
              />
            ))}
          </ul>
        </nav>
      </aside>

      <MobileSidebar
        isOpen={isOpen}
        handle={handle}
        options={options}
        lastOpened={lastClickedChip}
        handleChipClick={handleChipClick}
      />
    </>
  );
}
