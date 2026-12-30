import type { ComponentProps } from "react";

/** A labelled input with an optional hint, connected to its error. */
export function Field({
  label,
  name,
  hint,
  errors,
  ...input
}: {
  label: string;
  name: string;
  hint?: string;
  errors?: string[];
} & ComponentProps<"input">) {
  const describedBy = [errors && `${name}-error`, hint && `${name}-hint`]
    .filter(Boolean)
    .join(" ");

  return (
    <div>
      <label htmlFor={name} className="field-label">
        {label}
      </label>
      <input
        id={name}
        name={name}
        className="field"
        aria-invalid={errors ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...input}
      />
      <FieldError name={name} errors={errors} />
      {hint && (
        <p id={`${name}-hint`} className="mt-1.5 text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

export function FieldError({ name, errors }: { name: string; errors?: string[] }) {
  if (!errors) return null;
  return (
    <p id={`${name}-error`} className="field-error">
      {errors[0]}
    </p>
  );
}
