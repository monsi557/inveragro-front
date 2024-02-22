import { Controller, type FieldValues, type Path } from "react-hook-form";
import { type ReactNode, type Ref, forwardRef } from "react";
import { Input } from "@nextui-org/react";

import type { IntegratedInputProps } from "@/types";

function ReferredInput<G extends FieldValues>({ name, control, ...props }: IntegratedInputProps<G>): ReactNode {
  return (
    <Controller
      control={control}
      name={name as Path<G>}
      rules={
        props.onlyNumbers
          ? {
              onChange: ({ target: { value } }) => {
                if (isNaN(value)) return "";
                else return parseFloat(value);
              },
            }
          : {}
      }
      render={({ field }) => {
        return <Input type={props.onlyNumbers ? "number" : "text"} {...props} {...field} />;
      }}
    />
  );
}

const IntegratedInput = forwardRef((props: IntegratedInputProps<any>, ref: Ref<HTMLInputElement>) => {
  return <ReferredInput {...props} {...ref} />;
});

export default IntegratedInput;
