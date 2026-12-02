"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Loader2, Save } from "lucide-react";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";

/**
 * The values submitted by an admin form.
 *
 * Every value arrives as a string — that is what `FormData` produces. The
 * individual editors convert them to the right type before calling the
 * server action.
 */
export type AdminFormValues = Record<string, string>;

export interface AdminFormResult {
  ok: boolean;
  errors?: Record<string, string>;
  message?: string;
}

/**
 * A generic admin form shell.
 *
 * It owns the pending state and the error banner, and passes the field-level
 * errors to its children through a render prop — so each admin editor only
 * has to describe its own fields.
 */
export function AdminForm({
  action,
  children,
  submitLabel,
  successRedirect,
}: {
  action: (values: AdminFormValues) => Promise<AdminFormResult>;
  children: (state: { errors: Record<string, string> }) => React.ReactNode;
  submitLabel?: string;
  /** Where to go after a successful submit — defaults to staying on the page. */
  successRedirect?: string;
}) {
  const dict = useAdminDictionary();
  const router = useRouter();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const values: AdminFormValues = {};
    for (const [key, value] of formData.entries()) {
      // A checkbox contributes either its value or nothing at all.
      if (typeof value === "string") values[key] = value;
    }

    startTransition(async () => {
      setErrors({});
      setMessage(null);

      const result = await action(values);

      if (!result.ok) {
        setErrors(result.errors ?? {});
        setMessage(
          result.message ??
            (result.errors && Object.keys(result.errors).length > 0
              ? dict.common.errorFields
              : dict.common.errorGeneric),
        );
        return;
      }

      if (successRedirect) {
        router.push(successRedirect);
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      {message ? (
        <p
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          {message}
        </p>
      ) : null}

      {children({ errors })}

      <div>
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-pill bg-accent px-5 text-sm font-medium text-white shadow-card transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Save className="size-4" aria-hidden="true" />
          )}
          {isPending ? dict.common.saving : (submitLabel ?? dict.common.save)}
        </button>
      </div>
    </form>
  );
}
