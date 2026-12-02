"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ExternalLink, LogOut } from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { AdminLanguageSwitcher } from "@/components/admin/admin-language-switcher";
import { useAdminDictionary, useAdminLocale } from "@/components/admin/admin-locale-provider";

/**
 * The admin top bar.
 *
 * Shows the signed-in administrator and offers a sign-out button.
 */
export function AdminTopBar({
  email,
  name,
  siteUrl,
}: {
  email: string;
  name: string;
  siteUrl: string;
}) {
  const dict = useAdminDictionary();
  const locale = useAdminLocale();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handleSignOut() {
    startTransition(async () => {
      await authClient.signOut();
      router.push("/login");
      router.refresh();
    });
  }

  return (
    <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-border bg-bg/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex items-center gap-3">
        <span className="inline-flex size-9 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">
          {(name || email).slice(0, 1).toUpperCase()}
        </span>
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-medium">{name || email}</span>
          <span className="text-xs text-fg-subtle">{email}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <AdminLanguageSwitcher locale={locale} />

        <a
          href={siteUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex h-9 items-center gap-2 rounded-pill border border-border bg-surface px-3 text-sm text-fg-muted transition-colors hover:border-accent/50 hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <ExternalLink className="size-3.5" aria-hidden="true" />
          {dict.topBar.viewSite}
        </a>

        <button
          type="button"
          onClick={handleSignOut}
          disabled={isPending}
          aria-busy={isPending}
          className="inline-flex h-9 items-center gap-2 rounded-pill border border-border bg-surface px-3 text-sm text-fg-muted transition-colors hover:border-danger/50 hover:text-danger focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:pointer-events-none disabled:opacity-50"
        >
          <LogOut className="size-3.5" aria-hidden="true" />
          {isPending ? dict.topBar.signingOut : dict.topBar.signOut}
        </button>
      </div>
    </header>
  );
}
