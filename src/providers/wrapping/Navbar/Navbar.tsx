import AppBreadcrumb from "./AppBreadcrumb.tsx";
import Notifications from "./Notifications.tsx";
import { List } from "@phosphor-icons/react";
import { Button } from "@nextui-org/react";
import UserMenu from "./UserMenu.tsx";

import type { MouseEventHandler, ReactElement } from "react";
import type { INavbarProps } from "@/types";

export default function Navbar({ user, logOut, sbOpen, handleClose, changeLang, t }: INavbarProps): ReactElement {
  return (
    <header className="sticky top-0 z-30 border-b border-foreground bg-background">
      <div className="pl-2 pr-8 sm:pl-4 ms:pr-2">
        <div className="flex items-center justify-between h-16 -mb-px">
          {/* Header: Left side */}
          <div className="flex gap-4 my-2">
            {/* Hamburger button */}
            <Button
              size="md"
              isIconOnly
              variant="ghost"
              onClick={handleClose}
              aria-expanded={sbOpen}
              aria-controls="sidebar"
              className="transition-colors border-none hover:text-primary"
            >
              <List size={25} />
            </Button>
            <AppBreadcrumb />
          </div>

          {/* Header: Right side */}
          <div className="flex items-center space-x-3">
            {/* <div className="flex gap-4">
              <SearchBTN isOpen={isCMKOpen} onOpenChange={openChangeCMK} />
              <Notifications ammount={1} />
            </div> */}
            <hr className="w-px h-8 border-none bg-foreground" />
            <UserMenu
              t={t}
              logOut={logOut}
              userData={user}
              changeLang={changeLang as MouseEventHandler<HTMLLIElement>}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
