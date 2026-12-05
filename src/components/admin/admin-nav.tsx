"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  FileText,
  FolderGit2,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Settings,
  Sparkles,
  User,
  Users,
  Wrench,
} from "lucide-react";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import { cn } from "@/lib/utils/cn";

/**
 * The admin navigation.
 *
 * A client component so it can highlight the active item from the current
 * pathname.
 */

export interface AdminNavItem {
  href: string;
  /** The key of the label in `dict.admin.nav`. */
  labelKey:
    | "dashboard"
    | "profile"
    | "projects"
    | "blog"
    | "skills"
    | "experience"
    | "messages"
    | "settings"
    | "account"
    | "users";
  icon:
    | "dashboard"
    | "profile"
    | "projects"
    | "blog"
    | "skills"
    | "experience"
    | "messages"
    | "settings"
    | "account"
    | "users";
}

export const adminNavItems: AdminNavItem[] = [
  { href: "/admin", labelKey: "dashboard", icon: "dashboard" },
  { href: "/admin/profile", labelKey: "profile", icon: "profile" },
  { href: "/admin/projects", labelKey: "projects", icon: "projects" },
  { href: "/admin/blog", labelKey: "blog", icon: "blog" },
  { href: "/admin/skills", labelKey: "skills", icon: "skills" },
  { href: "/admin/experience", labelKey: "experience", icon: "experience" },
  { href: "/admin/messages", labelKey: "messages", icon: "messages" },
  { href: "/admin/users", labelKey: "users", icon: "users" },
  { href: "/admin/settings", labelKey: "settings", icon: "settings" },
  { href: "/admin/account", labelKey: "account", icon: "account" },
];

const ICONS = {
  dashboard: LayoutDashboard,
  profile: User,
  projects: FolderGit2,
  blog: FileText,
  skills: Wrench,
  experience: Briefcase,
  messages: Inbox,
  settings: Settings,
  account: KeyRound,
  users: Users,
} as const;

export function AdminNav() {
  const pathname = usePathname();
  const dict = useAdminDictionary();

  return (
    <nav aria-label={dict.nav.label} className="flex flex-col gap-1">
      {adminNavItems.map((item) => {
        const Icon = ICONS[item.icon];
        // `/admin` is only active on an exact match; the others match by prefix.
        const isActive =
          item.href === "/admin"
            ? pathname === "/admin" || pathname === "/admin/"
            : pathname === item.href || pathname.startsWith(`${item.href}/`);

        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
              isActive ? "bg-accent-soft text-accent" : "text-fg-muted hover:bg-surface-raised hover:text-fg",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {dict.nav[item.labelKey]}
          </Link>
        );
      })}
    </nav>
  );
}

/** The admin brand mark. */
export function AdminBrand({ siteName }: { siteName: string }) {
  const dict = useAdminDictionary();

  return (
    <Link
      href="/admin"
      className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <span className="inline-flex size-8 items-center justify-center rounded-lg bg-accent text-white">
        <Sparkles className="size-4" aria-hidden="true" />
      </span>
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold tracking-tight">{siteName}</span>
        <span className="text-xs text-fg-subtle">{dict.brand.label}</span>
      </span>
    </Link>
  );
}
