import { Controller, type FieldValues, type Path } from "react-hook-form";
import { type ReactNode, type Ref, forwardRef } from "react";
import { Textarea } from "@nextui-org/react";

import type { IntegratedTextAreaProps } from "@/types";

function ReferredTextArea<G extends FieldValues>({
  name,
  control,
  ...props
}: IntegratedTextAreaProps<G>): ReactNode {
  return (
    <Controller
      name={name as Path<G>}
      control={control}
      render={({ field }) => <Textarea {...props} {...field} />}
    />
  );
}

const IntegratedTextArea = forwardRef((props: IntegratedTextAreaProps<any>, ref: Ref<HTMLTextAreaElement>) => {
  return <ReferredTextArea {...props} {...ref} />;
});

export default IntegratedTextArea;
