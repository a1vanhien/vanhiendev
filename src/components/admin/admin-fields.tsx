"use client";

import { cn } from "@/lib/utils/cn";

/**
 * Form primitives for the admin dashboard.
 *
 * They mirror the public `Input` / `Textarea` components but are not exported
 * from `@/components/ui` — the admin bundle stays separate from the public
 * site.
 */

const FIELD_CLASS =
  "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg placeholder:text-fg-subtle focus-visible:border-accent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50";

export function AdminField({
  label,
  name,
  error,
  hint,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  children: (props: {
    id: string;
    name: string;
    "aria-invalid": boolean | undefined;
    "aria-describedby": string | undefined;
  }) => React.ReactNode;
}) {
  const describedBy = error ? `${name}-error` : hint ? `${name}-hint` : undefined;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={name} className="text-sm font-medium text-fg">
        {label}
      </label>

      {children({
        id: name,
        name,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": describedBy,
      })}

      {error ? (
        <p id={`${name}-error`} role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${name}-hint`} className="text-xs text-fg-subtle">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function AdminInput({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(FIELD_CLASS, className)} {...props} />;
}

export function AdminTextarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-fg placeholder:text-fg-subtle focus-visible:border-accent focus-visible:outline-none",
        className,
      )}
      {...props}
    />
  );
}

export function AdminCheckbox({
  label,
  name,
  defaultChecked,
  hint,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
  hint?: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <input
        id={name}
        name={name}
        type="checkbox"
        defaultChecked={defaultChecked}
        value="true"
        className="mt-1 size-4 rounded border-border accent-[var(--color-accent)]"
      />
      <div className="flex flex-col gap-0.5">
        <label htmlFor={name} className="text-sm font-medium text-fg">
          {label}
        </label>
        {hint ? <p className="text-xs text-fg-subtle">{hint}</p> : null}
      </div>
    </div>
  );
}

/** A two-column grid for the admin forms. */
export function AdminFieldset({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <fieldset className="flex flex-col gap-4 rounded-card border border-border bg-surface p-5">
      <legend className="px-1 text-sm font-semibold tracking-tight text-fg">{title}</legend>
      {hint ? <p className="-mt-2 text-xs text-fg-subtle">{hint}</p> : null}
      {children}
    </fieldset>
  );
}
