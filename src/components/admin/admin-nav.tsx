"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Briefcase,
  FileText,
  FolderGit2,
  Inbox,
  LayoutDashboard,
  Settings,
  Sparkles,
  User,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

/**
 * The admin navigation.
 *
 * A client component so it can highlight the active item from the current
 * pathname.
 */

export interface AdminNavItem {
  href: string;
  label: string;
  icon: "dashboard" | "profile" | "projects" | "blog" | "skills" | "experience" | "messages" | "settings";
}

export const adminNavItems: AdminNavItem[] = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/profile", label: "Profile", icon: "profile" },
  { href: "/admin/projects", label: "Projects", icon: "projects" },
  { href: "/admin/blog", label: "Blog", icon: "blog" },
  { href: "/admin/skills", label: "Skills", icon: "skills" },
  { href: "/admin/experience", label: "Experience", icon: "experience" },
  { href: "/admin/messages", label: "Messages", icon: "messages" },
  { href: "/admin/settings", label: "Settings", icon: "settings" },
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
} as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin sections" className="flex flex-col gap-1">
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
              isActive
                ? "bg-accent-soft text-accent"
                : "text-fg-muted hover:bg-surface-raised hover:text-fg",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** The admin brand mark. */
export function AdminBrand({ siteName }: { siteName: string }) {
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
        <span className="text-xs text-fg-subtle">Admin</span>
      </span>
    </Link>
  );
}
