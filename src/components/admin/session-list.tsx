"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2, LogOut, Monitor } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import { revokeOtherSessions } from "@/lib/actions/account";
import { formatDateTime } from "@/lib/utils/format";

/**
 * The list of active sessions.
 *
 * Every session gets a row, so the owner can see where the account is
 * signed in and can sign the other devices out in one click.
 */
export function SessionList({
  sessions,
}: {
  sessions: { id: string; createdAt: string; expiresAt: string; current: boolean }[];
}) {
  const dict = useAdminDictionary();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const others = sessions.filter((session) => !session.current);

  function handleRevoke() {
    startTransition(async () => {
      const result = await revokeOtherSessions();
      if (result.ok) router.refresh();
    });
  }

  if (sessions.length === 0) {
    return (
      <div className="rounded-card border-border bg-surface/50 text-fg-muted border border-dashed px-6 py-10 text-center text-sm">
        {dict.account.noSessions}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {sessions.map((session) => (
          <li
            key={session.id}
            className="rounded-card border-border bg-surface flex flex-wrap items-center justify-between gap-3 border px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <Monitor className="text-fg-subtle size-4 shrink-0" aria-hidden="true" />
              <div className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">
                  {formatDateTime(session.createdAt, dict.locale)}
                </span>
                <span className="text-fg-subtle text-xs">
                  {dict.account.expires.replace(
                    "{date}",
                    formatDateTime(session.expiresAt, dict.locale),
                  )}
                </span>
              </div>
            </div>

            {session.current ? (
              <Badge variant="success">{dict.account.thisDevice}</Badge>
            ) : null}
          </li>
        ))}
      </ul>

      {others.length > 0 ? (
        <div className="border-border flex items-center justify-between border-t pt-4">
          <p className="text-fg-subtle text-xs">
            {dict.account.othersSignedIn.replace("{count}", String(others.length))}
          </p>
          <button
            type="button"
            onClick={handleRevoke}
            disabled={isPending}
            aria-busy={isPending}
            className="rounded-pill border-border text-fg-muted hover:border-danger/50 hover:text-danger inline-flex h-9 items-center gap-2 border px-3 text-sm transition-colors disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-3.5" aria-hidden="true" />
            )}
            {isPending ? dict.account.signingOut : dict.account.signOutOthers}
          </button>
        </div>
      ) : null}
    </div>
  );
}
