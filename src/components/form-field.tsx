import type { ComponentProps } from "react";

type FieldProps = ComponentProps<"input"> & {
  label: string;
  errors?: string[];
  multiline?: boolean;
};

export function FormField({ label, errors, multiline, ...props }: FieldProps) {
  const className =
    "w-full rounded-md border border-zinc-300 bg-transparent px-3 py-2 outline-none focus:border-sky-500 dark:border-zinc-700";
  const describedBy = errors?.length ? `${props.name}-error` : undefined;
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium">{label}</span>
      {multiline ? (
        <textarea
          name={props.name}
          defaultValue={props.defaultValue}
          maxLength={props.maxLength}
          rows={3}
          className={className}
          aria-describedby={describedBy}
        />
      ) : (
        <input
          {...props}
          className={className}
          aria-describedby={describedBy}
        />
      )}
      {errors?.length ? (
        <span id={describedBy} className="text-red-600">
          {errors[0]}
        </span>
      ) : null}
    </label>
  );
}

export const buttonClass =
  "rounded-full bg-sky-500 px-4 py-2 font-bold text-white hover:bg-sky-600 disabled:opacity-50";
