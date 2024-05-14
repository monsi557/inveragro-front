import { SignOut, GlobeHemisphereEast, DotsThree, IdentificationBadge, Sun, Moon } from "@phosphor-icons/react";
import { Avatar, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, User } from "@nextui-org/react";
import { defaultUser, useWindowSize, capitalize } from "@/utils";
import { useTheme } from "@/providers/ThemeProvider";
// import { useNavigate } from "react-router-dom";

import type { IUserMenuProps } from "@/types";
import type { ReactElement } from "react";

export default function UserMenu(props: IUserMenuProps): ReactElement {
  const { userData: { email, firstname, lastname, picture, } = defaultUser, logOut, changeLang, t } = props;
 // const { userData: { email, firstname, lastname, picture, id } = defaultUser, logOut, changeLang, t } = props;
  const { innerWidth } = useWindowSize();
  const { setTheme, theme } = useTheme();
  // const nav = useNavigate();

  // function goToProf() {
  //   nav(`/Settings/Profile/${JSON.stringify({ val: id })}`, { unstable_viewTransition: true });
  // }

  return (
    <Dropdown as="div" showArrow backdrop="opaque" placement="bottom-end" aria-label="Profile DropDown">
      <DropdownTrigger>
        {innerWidth >= 580 ? (
          <User
            as="button"
            description={email}
            aria-label="Profile Badge"
            name={capitalize(firstname + " " + lastname) ?? "Jhon Doe"}
            avatarProps={{
              size: "sm",
              isBordered: true,
              showFallback: true,
              className: "hidden",
              fallback: <IdentificationBadge size={19} />,
              src: !picture ? defaultUser.picture : picture,
            }}
          />
        ) : (
          <Avatar
            size="sm"
            isBordered
            showFallback
            color="default"
            fallback={<DotsThree size={20} />}
            className="ml-2 transition-transform"
            src={!picture ? defaultUser.picture : picture}
          />
        )}
      </DropdownTrigger>
      <DropdownMenu aria-label="Profile Actions" variant="bordered" selectionMode="single">
        {/* <DropdownItem key="user" startContent={<IdentificationBadge size={20} />} onClick={goToProf}>
          {t && t("my_prof")}
        </DropdownItem> */}
        <DropdownItem
          key="change_theme"
          endContent={t && t(theme)}
          onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          startContent={theme === "light" ? <Sun size={20} /> : <Moon size={20} />}
        >
          {t && t("change_theme")}
        </DropdownItem>

        <DropdownItem
          key="change"
          onClick={changeLang}
          endContent={t && t("lang")}
          startContent={<GlobeHemisphereEast size={20} />}
        >
          {t && t("chang_lag")}
        </DropdownItem>

        <DropdownItem
          key="logout"
          color="danger"
          onClick={logOut}
          className="text-danger"
          startContent={<SignOut size={20} />}
        >
          {t && t("logout")}
        </DropdownItem>
      </DropdownMenu>
    </Dropdown>
  );
}
