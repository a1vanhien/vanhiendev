"use client";

import { useRouter } from "next/navigation";
import { Fragment, useMemo, useState, useTransition } from "react";
import {
  Ban,
  Check,
  KeyRound,
  Loader2,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserCog,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import {
  deleteUser,
  revokeUserDesktopTokens,
  setUserBanned,
  setUserPassword,
  setUserRole,
  setUserTier,
} from "@/lib/actions/admin-users";

/**
 * The account-management table.
 *
 * Every row is one registered account of the website. The administrator can
 * change the desktop tier (FREE / BASIC / PRO), set an expiry date, grant or
 * revoke the administrator role, ban the account, reset the password, revoke
 * the desktop tokens and delete the account.
 *
 * All mutations go through Server Actions in `@/lib/actions/admin-users`,
 * which re-check the admin session server-side before touching the database.
 */

/** The tiers the desktop application understands. */
const TIERS = ["FREE", "BASIC", "PRO"] as const;

export interface AdminUserView {
  id: string;
  email: string;
  name: string;
  role: string;
  emailVerified: boolean;
  banned: boolean;
  banReason: string | null;
  createdAt: string;
  tier: string;
  tierConfigured: boolean;
  tierExpiresAt: string | null;
  activeDesktopTokens: number;
  providers: string[];
}

export function UserTable({ users }: { users: AdminUserView[] }) {
  const dict = useAdminDictionary();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // The search is a client-side filter — the list is small enough that a
  // round-trip to the server would only add latency.
  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return users;

    return users.filter(
      (user) =>
        user.email.toLowerCase().includes(term) ||
        user.name.toLowerCase().includes(term),
    );
  }, [search, users]);

  /** Run a Server Action and refresh the table when it succeeded. */
  function run(action: () => Promise<{ ok: boolean; message?: string }>, successText: string) {
    setError(null);
    setMessage(null);

    startTransition(async () => {
      const result = await action();

      if (!result.ok) {
        setError(result.message ?? dict.common.errorGeneric);
        return;
      }

      setMessage(successText);
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Search */}
      <div className="relative">
        <Search
          className="text-fg-subtle pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2"
          aria-hidden="true"
        />
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={dict.users.searchPlaceholder}
          aria-label={dict.users.search}
          className="border-border bg-surface text-fg placeholder:text-fg-subtle focus-visible:border-accent focus-visible:outline-none h-10 w-full rounded-lg border pl-9 pr-3 text-sm"
        />
      </div>

      {message ? (
        <p
          role="status"
          className="border-success/40 bg-success/5 text-success flex items-center gap-2 rounded-lg border px-4 py-3 text-sm"
        >
          <Check className="size-4 shrink-0" aria-hidden="true" />
          <span>{message}</span>
        </p>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="border-danger/40 bg-danger/5 text-danger rounded-lg border px-4 py-3 text-sm"
        >
          {error}
        </p>
      ) : null}

      {filtered.length === 0 ? (
        <div className="rounded-card border border-dashed border-border bg-surface/50 px-6 py-12 text-center text-sm text-fg-muted">
          {dict.users.empty}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-card border border-border bg-surface">
          <table className="w-full min-w-[48rem] text-left text-sm">
            <thead className="border-b border-border">
              <tr>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-fg-subtle"
                >
                  {dict.users.tableAccount}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-fg-subtle"
                >
                  {dict.users.tableTier}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-fg-subtle"
                >
                  {dict.users.tableRole}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-fg-subtle"
                >
                  {dict.users.tableJoined}
                </th>
                <th
                  scope="col"
                  className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-fg-subtle"
                >
                  {dict.users.tableStatus}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((user) => {
                const isExpanded = expanded === user.id;

                return (
                  <Fragment key={user.id}>
                    <tr className="transition-colors hover:bg-surface-raised">
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => setExpanded(isExpanded ? null : user.id)}
                          aria-expanded={isExpanded}
                          className="flex min-w-0 flex-col items-start gap-0.5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          <span className="truncate font-medium text-fg">{user.email}</span>
                          <span className="truncate text-xs text-fg-subtle">{user.name}</span>
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            user.tier === "PRO"
                              ? "accent"
                              : user.tier === "BASIC"
                                ? "success"
                                : "outline"
                          }
                        >
                          {user.tier}
                        </Badge>
                        {!user.tierConfigured ? (
                          <span
                            className="text-fg-subtle ml-2 text-xs"
                            title={dict.users.tierDefaultHint}
                          >
                            {dict.users.tierDefault}
                          </span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={user.role === "admin" ? "accent" : "default"}>
                          {user.role === "admin" ? dict.users.roleAdmin : dict.users.roleUser}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-fg-subtle">{user.createdAt}</td>
                      <td className="px-4 py-3">
                        {user.banned ? (
                          <Badge variant="danger">{dict.users.statusBanned}</Badge>
                        ) : (
                          <Badge variant="success">{dict.users.statusActive}</Badge>
                        )}
                      </td>
                    </tr>

                    {isExpanded ? (
                      <tr className="bg-surface-raised/40">
                        <td colSpan={5} className="px-4 py-4">
                          <UserDetail
                            user={user}
                            isPending={isPending}
                            onRun={run}
                          />
                        </td>
                      </tr>
                    ) : null}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/**
 * The detail panel of one account.
 *
 * It holds the tier editor, the role switch, the ban switch, the password
 * reset and the destructive actions.
 */
function UserDetail({
  user,
  isPending,
  onRun,
}: {
  user: AdminUserView;
  isPending: boolean;
  onRun: (
    action: () => Promise<{ ok: boolean; message?: string }>,
    successText: string,
  ) => void;
}) {
  const dict = useAdminDictionary();
  const [tier, setTier] = useState<string>(user.tier);
  const [expiresAt, setExpiresAt] = useState<string>(
    user.tierExpiresAt ? user.tierExpiresAt.slice(0, 10) : "",
  );
  const [password, setPassword] = useState("");

  const providers = user.providers.length > 0 ? user.providers.join(", ") : "—";

  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-fg-subtle text-xs">{dict.users.providers}</span>
          <span className="text-fg text-sm capitalize">{providers}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-fg-subtle text-xs">{dict.users.activeTokens}</span>
          <span className="text-fg text-sm">{user.activeDesktopTokens}</span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-fg-subtle text-xs">{dict.users.emailVerified}</span>
          <span className="text-fg text-sm">
            {user.emailVerified ? dict.common.yes : dict.common.no}
          </span>
        </div>
      </div>

      {user.banned && user.banReason ? (
        <p className="border-danger/40 bg-danger/5 text-danger rounded-lg border px-3 py-2 text-xs">
          {dict.users.banReason}: {user.banReason}
        </p>
      ) : null}

      {/* Tier */}
      <section className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`tier-${user.id}`} className="text-sm font-medium text-fg">
            {dict.users.tierLabel}
          </label>
          <select
            id={`tier-${user.id}`}
            value={tier}
            onChange={(event) => setTier(event.target.value)}
            disabled={isPending}
            className="border-border bg-surface text-fg focus-visible:border-accent focus-visible:outline-none h-10 rounded-lg border px-3 text-sm"
          >
            {TIERS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`expiry-${user.id}`} className="text-sm font-medium text-fg">
            {dict.users.expiryLabel}
          </label>
          <input
            id={`expiry-${user.id}`}
            type="date"
            value={expiresAt}
            onChange={(event) => setExpiresAt(event.target.value)}
            disabled={isPending}
            className="border-border bg-surface text-fg focus-visible:border-accent focus-visible:outline-none h-10 rounded-lg border px-3 text-sm"
          />
        </div>

        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            onRun(
              () => setUserTier(user.id, tier, expiresAt ? new Date(expiresAt).toISOString() : null),
              dict.users.tierUpdated,
            )
          }
          className="rounded-pill bg-accent hover:bg-accent-hover inline-flex h-10 items-center gap-2 px-4 text-sm font-medium text-white transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ShieldCheck className="size-4" aria-hidden="true" />
          )}
          {dict.users.saveTier}
        </button>
      </section>

      {/* Password */}
      <section className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`password-${user.id}`} className="text-sm font-medium text-fg">
            {dict.users.newPassword}
          </label>
          <input
            id={`password-${user.id}`}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="new-password"
            minLength={8}
            placeholder={dict.users.newPasswordHint}
            disabled={isPending}
            className="border-border bg-surface text-fg placeholder:text-fg-subtle focus-visible:border-accent focus-visible:outline-none h-10 w-56 rounded-lg border px-3 text-sm"
          />
        </div>

        <button
          type="button"
          disabled={isPending || password.length < 8}
          onClick={() => {
            onRun(() => setUserPassword(user.id, password), dict.users.passwordUpdated);
            setPassword("");
          }}
          className="border-border text-fg-muted hover:border-accent/50 hover:text-accent inline-flex h-10 items-center gap-2 rounded-pill border px-4 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          <KeyRound className="size-4" aria-hidden="true" />
          {dict.users.setPassword}
        </button>
      </section>

      {/* Actions */}
      <section className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            onRun(
              () => revokeUserDesktopTokens(user.id),
              dict.users.tokensRevoked,
            )
          }
          className="border-border text-fg-muted hover:border-accent/50 hover:text-accent inline-flex h-9 items-center gap-2 rounded-pill border px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {dict.users.revokeTokens}
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            onRun(
              () => setUserRole(user.id, user.role === "admin" ? "user" : "admin"),
              user.role === "admin" ? dict.users.roleRevoked : dict.users.roleGranted,
            )
          }
          className="border-border text-fg-muted hover:border-accent/50 hover:text-accent inline-flex h-9 items-center gap-2 rounded-pill border px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          <UserCog className="size-3.5" aria-hidden="true" />
          {user.role === "admin" ? dict.users.removeAdminRole : dict.users.makeAdmin}
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() =>
            onRun(
              () => setUserBanned(user.id, !user.banned),
              user.banned ? dict.users.unbanned : dict.users.banned,
            )
          }
          className="border-border text-fg-muted hover:border-warning/50 hover:text-warning inline-flex h-9 items-center gap-2 rounded-pill border px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          <Ban className="size-3.5" aria-hidden="true" />
          {user.banned ? dict.users.unban : dict.users.ban}
        </button>

        <button
          type="button"
          disabled={isPending}
          onClick={() => {
            if (!window.confirm(dict.users.deleteConfirm)) return;
            onRun(() => deleteUser(user.id), dict.users.deleted);
          }}
          className="border-border text-fg-muted hover:border-danger/50 hover:text-danger ml-auto inline-flex h-9 items-center gap-2 rounded-pill border px-3 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:opacity-50"
        >
          {isPending ? (
            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
          ) : (
            <Trash2 className="size-3.5" aria-hidden="true" />
          )}
          {dict.common.delete}
        </button>
      </section>
    </div>
  );
}
