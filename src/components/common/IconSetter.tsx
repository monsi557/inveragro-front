import {
  User,
  Gear,
  Money,
  Coins,
  Truck,
  Kanban,
  UserList,
  Notebook,
  HouseLine,
  HandCoins,
  UsersThree,
  UserCircle,
  TrafficCone,
  ListNumbers,
  ClipboardText,
  CirclesThreePlus,
  Key,
  TreeStructure,
  MapTrifold,
  Article, 
  Building,
} from "@phosphor-icons/react";

import type { ReactElement } from "react";
import type { IconsProps } from "@/types";

export default function CommonIconSetter({ iN = "", className, size }: IconsProps): ReactElement {
  switch (iN.toLowerCase()) {
    case "dashboard":
      return <CirclesThreePlus className={className} size={size} />;
    case "services":
      return <HandCoins className={className} size={size} />;
    case "orders":
      return <ClipboardText className={className} size={size} />;
    case "money":
    case "billing":
      return <Money className={className} size={size} />;
    case "quotations":
      return <Kanban className={className} size={size} />;
    case "traffic":
      return <TrafficCone className={className} size={size} />;
    case "users":
    case "customers":
      return <UsersThree className={className} size={size} />;
    case "accounts":
      return <Coins className={className} size={size} />;
    case "configurations":
    case "settings":
      return <Gear className={className} size={size} />;
    case "list":
      return <ListNumbers className={className} size={size} />;
    case "user":
      return <User className={className} size={size} />;
    case "delivery":
    case "proofofdelivery":
      return <Truck className={className} size={size} />;
    case "userlist":
      return <UserList className={className} size={size} />;
    case "home":
      return <HouseLine className={className} size={size} />;
    case "profile":
      return <UserCircle className={className} size={size} />;
    case "permissons":
      return <Key className={className} size={size} />;
    case "three":
      return <TreeStructure className={className} size={size} />;
    case "inventory":
      return <Notebook className={className} size={size} />;
    case "proyects":
      return <MapTrifold className={className} size={size} />;
    case "preinvoice":
      return <Article className={className} size={size} />;
    case "company":
      return <Building className={className} size={size} />;
    default:
      return <></>;
  }
}
