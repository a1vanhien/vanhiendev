import type { Metadata } from "next";
import { ChangePasswordForm } from "@/components/admin/change-password-form";
import { SessionList } from "@/components/admin/session-list";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getAdminSession } from "@/lib/auth-guards";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { listSessions } from "@/lib/actions/account";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
};

/**
 * The account page.
 *
 * It holds everything that belongs to the signed-in administrator rather
 * than to the portfolio content — the password change and the list of active
 * sessions.
 */
export default async function AdminAccountPage() {
  const [session, sessions, dict] = await Promise.all([
    getAdminSession(),
    listSessions(),
    getAdminDictionary(),
  ]);

  return (
    <>
      <AdminPageHeader title={dict.account.title} description={dict.account.description} />

      <div className="flex flex-col gap-8">
        <section className="rounded-card border-border bg-surface border p-5">
          <h2 className="text-fg text-sm font-semibold tracking-tight">{dict.account.signedInAs}</h2>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-0.5">
              <dt className="text-fg-subtle text-xs">{dict.account.email}</dt>
              <dd className="text-fg text-sm">{session?.user.email ?? "—"}</dd>
            </div>
            <div className="flex flex-col gap-0.5">
              <dt className="text-fg-subtle text-xs">{dict.account.role}</dt>
              <dd className="text-fg text-sm">{session?.user.role ?? "—"}</dd>
            </div>
          </dl>
        </section>

        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold tracking-tight">{dict.account.changePassword}</h2>
          <ChangePasswordForm />
        </div>

        <div className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold tracking-tight">{dict.account.activeSessions}</h2>
          <SessionList sessions={sessions} />
        </div>
      </div>
    </>
  );
}
