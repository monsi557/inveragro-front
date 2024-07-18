import {
  Tag,
  Gear,
  Truck,
  Wallet,
  Receipt,
  Command,
  Notches,
  UserList,
  ReceiptX,
  HandCoins,
  FlowArrow,
  MapTrifold,
  UsersThree,
  AddressBook,
  ShoppingCart,
  ClipboardText,
  Article,
  Building
} from "@phosphor-icons/react";

import type { IIconSetterProps } from "@/types";
import type { ReactElement } from "react";

export default function CommonIconSetter({ icon = "", className = "", size }: IIconSetterProps): ReactElement {
  switch (icon.toLowerCase()) {
    case "employees":
      return <AddressBook className={className} size={size} />;
    case "users":
      return <UsersThree className={className} size={size} />;
    case "areas":
      return <Notches className={className} size={size} />;
    case "reporting":
      return <Receipt className={className} size={size} />;
    case "sales":
      return <Tag className={className} size={size} />;
    case "payroll":
      return <Wallet className={className} size={size} />;
    case "suppliers":
      return <FlowArrow className={className} size={size} />;
    case "accounting":
      return <Receipt className={className} size={size} />;
    case "clients":
      return <UserList className={className} size={size} />;
    case "projects":
      return <MapTrifold className={className} size={size} />;
    case "pucharshing":
      return <ShoppingCart className={className} size={size} />;
    case "services":
      return <HandCoins className={className} size={size} />;
    case "invoicing":
      return <ReceiptX className={className} size={size} />;
    case "configurations":
      return <Gear className={className} size={size} />;
    case "dashboard":
      return <Command className={className} size={size} />;
    case "inventory":
      return <ClipboardText className={className} size={size} />;
    case "equipment":
      return <Truck className={className} size={size} />;
    case "preinvoice":
      return <Article className={className} size={size} />;
    case "company":
      return <Building className={className} size={size} />;
    default:
      return <></>;
  }
}
