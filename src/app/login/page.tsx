import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth-guards";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { AdminLanguageSwitcher } from "@/components/admin/admin-language-switcher";
import { AdminLocaleProvider } from "@/components/admin/admin-locale-provider";
import { LoginForm } from "./login-form";

/**
 * The admin login page.
 *
 * A signed-in administrator is redirected straight to the dashboard.
 */
export default async function LoginPage() {
  const session = await getAdminSession();

  if (session) {
    redirect("/admin");
  }

  const dict = await getAdminDictionary();

  return (
    <AdminLocaleProvider dict={dict}>
      <main className="flex min-h-dvh items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-6 flex justify-end">
            <AdminLanguageSwitcher locale={dict.locale} />
          </div>

          <div className="mb-8 flex flex-col items-center gap-3 text-center">
            <span className="inline-flex size-12 items-center justify-center rounded-card border border-border bg-surface">
              <ShieldCheck className="size-6 text-accent" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <h1 className="text-2xl font-bold tracking-tight">{dict.login.title}</h1>
              <p className="text-sm text-fg-muted">{dict.login.description}</p>
            </div>
          </div>

          <div className="rounded-card border border-border bg-surface p-6 shadow-card">
            {/* `useSearchParams` requires a Suspense boundary. */}
            <Suspense fallback={<div className="h-64" />}>
              <LoginForm />
            </Suspense>
          </div>
        </div>
      </main>
    </AdminLocaleProvider>
  );
}
