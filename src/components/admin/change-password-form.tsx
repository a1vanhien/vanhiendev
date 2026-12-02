"use client";

import { useState, useTransition } from "react";
import { KeyRound, Loader2, ShieldCheck } from "lucide-react";
import { AdminField, AdminFieldset, AdminInput } from "@/components/admin/admin-fields";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import { changePassword } from "@/lib/actions/account";

/**
 * The password-change form.
 *
 * The password hash is written by better-auth on the server, so the current
 * password is never trusted blindly — it is verified against the stored
 * hash before the new one is accepted.
 */
export function ChangePasswordForm() {
  const dict = useAdminDictionary();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const formData = new FormData(form);

    const currentPassword = String(formData.get("currentPassword") ?? "");
    const newPassword = String(formData.get("newPassword") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");
    const revokeOtherSessions = formData.get("revokeOtherSessions") === "true";

    setErrors({});
    setMessage(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await changePassword({
        currentPassword,
        newPassword,
        confirmPassword,
        revokeOtherSessions,
      });

      if (!result.ok) {
        setErrors(result.errors ?? {});
        setMessage(
          result.message ??
            (result.errors && Object.keys(result.errors).length > 0
              ? dict.common.errorFields
              : dict.account.errorGeneric),
        );
        return;
      }

      // Clear the form so the old password is not left in the DOM.
      form.reset();
      setSuccess(
        revokeOtherSessions ? dict.account.successRevoked : dict.account.success,
      );
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      {message ? (
        <p
          role="alert"
          className="border-danger/40 bg-danger/5 text-danger rounded-lg border px-4 py-3 text-sm"
        >
          {message}
        </p>
      ) : null}

      {success ? (
        <p
          role="status"
          className="border-success/40 bg-success/5 text-success flex items-start gap-2 rounded-lg border px-4 py-3 text-sm"
        >
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{success}</span>
        </p>
      ) : null}

      <AdminFieldset title={dict.account.passwordFieldset} hint={dict.account.passwordHint}>
        <AdminField
          label={dict.account.currentPassword}
          name="currentPassword"
          error={errors.currentPassword}
        >
          {(props) => (
            <AdminInput {...props} type="password" autoComplete="current-password" required />
          )}
        </AdminField>

        <AdminField label={dict.account.newPassword} name="newPassword" error={errors.newPassword}>
          {(props) => (
            <AdminInput
              {...props}
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          )}
        </AdminField>

        <AdminField
          label={dict.account.confirmPassword}
          name="confirmPassword"
          error={errors.confirmPassword}
        >
          {(props) => (
            <AdminInput
              {...props}
              type="password"
              autoComplete="new-password"
              minLength={8}
              required
            />
          )}
        </AdminField>

        <div className="flex items-start gap-3">
          <input
            id="revokeOtherSessions"
            name="revokeOtherSessions"
            type="checkbox"
            defaultChecked
            value="true"
            className="border-border mt-1 size-4 rounded accent-[var(--color-accent)]"
          />
          <div className="flex flex-col gap-0.5">
            <label htmlFor="revokeOtherSessions" className="text-fg text-sm font-medium">
              {dict.account.revokeOthers}
            </label>
            <p className="text-fg-subtle text-xs">{dict.account.revokeOthersHint}</p>
          </div>
        </div>
      </AdminFieldset>

      <div>
        <button
          type="submit"
          disabled={isPending}
          aria-busy={isPending}
          className="rounded-pill bg-accent shadow-card hover:bg-accent-hover focus-visible:outline-accent inline-flex h-10 items-center justify-center gap-2 px-5 text-sm font-medium text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <KeyRound className="size-4" aria-hidden="true" />
          )}
          {isPending ? dict.account.updating : dict.account.submit}
        </button>
      </div>
    </form>
  );
}
