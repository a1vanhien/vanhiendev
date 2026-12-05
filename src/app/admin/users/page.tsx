import type { Metadata } from "next";
import { AdminPageHeader, StatCard } from "@/components/admin/admin-ui";
import { UserTable } from "@/components/admin/user-table";
import { getAdminUsers } from "@/lib/queries/admin-users";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { formatFullDate } from "@/lib/utils/format";

export const metadata: Metadata = {
  title: "Users",
  robots: { index: false, follow: false },
};

/**
 * The account-management page.
 *
 * It lists every registered account of the website and lets the
 * administrator manage the desktop entitlements (tier and expiry), the role,
 * the ban state, the password and the desktop sessions.
 */
export default async function AdminUsersPage() {
  const [users, dict] = await Promise.all([getAdminUsers(), getAdminDictionary()]);

  const admins = users.filter((user) => user.role === "admin").length;
  const banned = users.filter((user) => user.banned).length;
  const licensed = users.filter(
    (user) => user.tier === "BASIC" || user.tier === "PRO",
  ).length;

  const rows = users.map((user) => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    emailVerified: user.emailVerified,
    banned: user.banned,
    banReason: user.banReason,
    createdAt: formatFullDate(user.createdAt, dict.locale),
    tier: user.tier,
    tierConfigured: user.tierConfigured,
    tierExpiresAt: user.tierExpiresAt ? user.tierExpiresAt.toISOString() : null,
    activeDesktopTokens: user.activeDesktopTokens,
    providers: user.providers,
  }));

  return (
    <>
      <AdminPageHeader
        title={dict.users.title}
        description={dict.users.description.replace("{count}", String(users.length))}
      />

      <section
        aria-label={dict.users.statsLabel}
        className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard label={dict.users.totalAccounts} value={users.length} />
        <StatCard label={dict.users.admins} value={admins} />
        <StatCard label={dict.users.licensed} value={licensed} />
        <StatCard label={dict.users.bannedCount} value={banned} />
      </section>

      <UserTable users={rows} />
    </>
  );
}
