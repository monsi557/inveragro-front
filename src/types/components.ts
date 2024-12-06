import type { IMenuOption, TActionCommonBillings, TGIdNamePair, TGIdVoucherPair, TMenuOptionChildrenProp, Theme } from "./common.ts";
import type { InputProps, TextAreaProps } from "@nextui-org/react";
import type { TEmployee, TPayrolls, TPricingsTableItem } from "./TableInterfaces.ts";
import type { Control, FieldValues } from "react-hook-form";
import type { MouseEventHandler, ReactNode } from "react";
import type { NavigateFunction } from "react-router-dom";
import type { TFunction } from "i18next";
import type { IUser } from "./store.ts";
import { InvoiceFormType } from "@/configs/Forms.ts";

export interface ITranslatableComponent {
  changeLang?: Function;
  t: TFunction<[string], undefined>;
  employee?: TEmployee,
  payload?: TPayrolls
  date?: any
}

export interface SimpleModalProps extends ITranslatableComponent {
  title?: string;
  phrase?: string;
  onOk?: Function;
  isActive?: boolean;
  onActiveChange?: (isOpen: boolean) => void;
}

export interface ThemeProviderProps {
  storageKey?: string;
  children: ReactNode;
  defaultTheme?: Theme;
}

export interface ISidebarProps {
  isOpen?: boolean;
  handle?: Function;
  onOpen?: Function;
  options?: Array<IMenuOption>;
  logOut?: MouseEventHandler<HTMLButtonElement>;
}

export interface ISideBarItemProps {
  icon?: string;
  text?: string;
  route?: string;
  alert?: boolean;
  isOpen?: boolean;
  active?: boolean;
  isHovered?: boolean;
  isSelected?: string;
  lastOpened?: boolean;
  handleHover?: Function;
  handleChipClick?: Function;
  childs?: Array<TMenuOptionChildrenProp>;
}

export interface IIconSetterProps {
  icon?: string;
  size?: number;
  className?: string;
}

export interface IMobileSidebarProps {
  isOpen?: boolean;
  handle?: Function;
  lastOpened?: number;
  handleChipClick?: Function;
  options?: Array<IMenuOption>;
}

export interface INavbarProps extends ITranslatableComponent {
  user?: IUser;
  sbOpen?: boolean;
  isCMKOpen: boolean;
  changeLang?: Function;
  logOut: MouseEventHandler;
  openChangeCMK: () => void;
  handleClose?: MouseEventHandler; //Stop Propagation And Open
}

export interface IUserMenuProps extends Pick<INavbarProps, "logOut" | "t"> {
  userData?: Omit<IUser, "role"> & { role: string };
  changeLang?: MouseEventHandler<HTMLLIElement>;
}

export interface IShowPToggleProps {
  changeSelect?: Function;
  isSelected?: boolean;
}

export interface ISimpleIconDropDownProps {
  options: Array<{ title: string; startIcon: ReactNode; pressAction: () => void }>;
}

export interface IEditButtonProps extends ITranslatableComponent {
  pressAction?: () => void;
  isLoading?: boolean;
  is?: boolean;
}

export interface IntegratedInputProps<G extends FieldValues> extends InputProps {
  name: string;
  control: Control<G>;
  onlyNumbers?: boolean;
}

export interface IntegratedTextAreaProps<G extends FieldValues> extends TextAreaProps {
  control: Control<G>;
  name: string;
}

export interface ICommonResizableBox {
  children?: ReactNode;
  resizable?: boolean;
  className?: string;
  height?: number;
  width?: number;
  style?: any;
}

export interface ImageSliderProps {
  images: string[];
  className?: string;
  autoplay?: boolean;
  children: ReactNode;
  overlay?: ReactNode;
  overlayClassName?: string;
  direction?: "up" | "down";
}

export interface IPopOverFilterProps {
  children?: ReactNode;
  isFetching?: boolean;
  areApplied?: boolean;
}

export interface ICommonDetailTableProps extends ITranslatableComponent {
  readonly?: boolean;
  id?: string | number;
  isDisabled?: boolean;
  nav: NavigateFunction;
  topContent?: any
}

export interface NullDetailTableProps extends ICommonDetailTableProps {
  readonly?: boolean;
  id?: string | number;
  isDisabled?: boolean;
  nav: NavigateFunction;
  topContent?: any
  range: any
}

export interface ICommonPrintable extends ITranslatableComponent { }

export interface IBillingTableProps extends ITranslatableComponent {
  handleAdd?: Function;
  updateItemQty: Function;
  handleDelete?: Function;
  content?: Array<TPricingsTableItem>;
  clientId?: number;
  items?: any;
  setItems?: any;
}

export interface IBillingModalProps extends ITranslatableComponent {
  doPress?: Function;
  hasButton?: boolean;
  isFetching?: boolean;
  billData?: TActionCommonBillings;
  voucher?: any
  show?: any
  setShow?: any
  isItbis?: boolean;
  isItbisConstruction?: boolean

}

export interface ITClientTableProps extends ITranslatableComponent {
  clickHandle?: Function;
}

export interface CommonSideCardProps<G> extends ITranslatableComponent {
  dataCollectorFn?: Function;
  data?: G;
  setInvoiceData: Function;
  invoiceData: InvoiceFormType | any;
  errors: any
  columns?: Array<any>
  rows?: Array<any>
  setIndirectCosts?: any;
  indirectCosts?: any;
  currencyOptions?: TGIdNamePair[];
  currencyOptionsLoading?: any;
  billingType?: TGIdNamePair[];
  billingTypeLoading?: any;
  billingTypeSelector?: any;
  setBillingTypeSelector?: any;
  paymentType?: TGIdNamePair[];
  paymentTypeLoading?: any;
  projects?: TGIdNamePair[];
  projectsLoading?: any;
  vouchers?: TGIdVoucherPair[];
  vouchersLoading?: any;
  voucher?: any;
  setVoucher?: any,
  isNew?: boolean,
  projectSelector?: any,
  setProjectSelector?: any,
  methodpaySelector?: any,
  setMethodpaySelector?: any
  setClientType?: any

}

export type TAdminDashboardStats = {
  totalProjects?: number;
  totalActiveEmployees?: number;
  totalDOPAmmount: {
    _sum: {
      total_ammount?: number | null;
    };
  };
  totalUSDAmmount: {
    _sum: {
      total_ammount?: number | null;
    };
  };
  totalspenses: {
    _sum: {
      total?: number | null;
    };
  },
  totalspensesUS: {
    _sum: {
      total?: number | null;
    };
  },
};

export interface IStatsCardProps {
  note?: string;
  icon?: string;
  title?: string;
  isLoading?: boolean;
  ammount?: string | number;
  onClick?: any
}

export interface IconsProps {
  iN?: string;
  size?: number;
  className?: string;
}
