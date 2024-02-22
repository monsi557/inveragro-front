import { VisuallyHidden, useSwitch } from "@nextui-org/react";
import { Eye, EyeSlash } from "@phosphor-icons/react";

import type { MouseEventHandler, ReactElement } from "react";
import type { IShowPToggleProps } from "@/types";

export default function ShowPasswordToggle({ isSelected, changeSelect }: IShowPToggleProps): ReactElement {
  // Hooks
  const { Component, slots, getBaseProps, getInputProps, getWrapperProps } = useSwitch({
    className: "bg-transparent",
    color: "primary",
  });

  return (
    <Component {...getBaseProps()}>
      <VisuallyHidden>
        <input {...getInputProps()} />
      </VisuallyHidden>
      <div
        {...getWrapperProps()}
        className={slots.wrapper({
          class: ["w-8 h-8", "flex items-center justify-center", "rounded-lg bg-transparent"],
        })}
        onClick={changeSelect as MouseEventHandler}
      >
        {isSelected ? <Eye size={20} /> : <EyeSlash size={20} />}
      </div>
    </Component>
  );
}
