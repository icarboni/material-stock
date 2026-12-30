import type { ComponentProps, ReactNode } from "react";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "~/components/ui/field";
import { Input } from "~/components/ui/input";
import { NativeSelect, NativeSelectOption } from "~/components/ui/native-select";

interface FieldTexts {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
}

/** Connects a control to its label, hint and error. */
function FormField({
  label,
  name,
  hint,
  errors,
  children,
}: FieldTexts & {
  children: (
    control: Pick<
      ComponentProps<"input">,
      "id" | "name" | "aria-invalid" | "aria-describedby"
    >
  ) => ReactNode;
}) {
  const describedBy = [errors && `${name}-error`, hint && `${name}-hint`]
    .filter(Boolean)
    .join(" ");

  return (
    <Field>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      {children({
        id: name,
        name,
        "aria-invalid": errors ? true : undefined,
        "aria-describedby": describedBy || undefined,
      })}
      {errors && <FieldError id={`${name}-error`}>{errors[0]}</FieldError>}
      {hint && <FieldDescription id={`${name}-hint`}>{hint}</FieldDescription>}
    </Field>
  );
}

export function InputField({
  label,
  name,
  hint,
  errors,
  ...input
}: FieldTexts & ComponentProps<"input">) {
  return (
    <FormField label={label} name={name} hint={hint} errors={errors}>
      {(control) => <Input {...control} {...input} />}
    </FormField>
  );
}

export function SelectField({
  label,
  name,
  hint,
  errors,
  options,
  ...select
}: FieldTexts & ComponentProps<"select"> & { options: { id: string; name: string }[] }) {
  return (
    <FormField label={label} name={name} hint={hint} errors={errors}>
      {({ id, "aria-invalid": invalid, "aria-describedby": describedBy }) => (
        <NativeSelect
          id={id}
          name={name}
          aria-invalid={invalid}
          aria-describedby={describedBy}
          {...select}
        >
          {options.map((option) => (
            <NativeSelectOption key={option.id} value={option.id}>
              {option.name}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      )}
    </FormField>
  );
}
