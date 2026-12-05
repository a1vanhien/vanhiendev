import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getSession } from "@/lib/auth-guards";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildOpenGraph } from "@/lib/seo/metadata";
import { AccountPanel, SignInForm } from "./account-panel";
import type { Metadata } from "next";

/**
 * The visitor account page.
 *
 * A signed-in visitor sees their account and can revoke the desktop
 * sessions. A visitor without a session gets the sign-in form.
 */

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.account.title,
    description: dict.account.description,
    alternates: {
      canonical: `/${dict.locale}/account`,
      languages: { en: "/en/account", vi: "/vi/account" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/account`,
      title: dict.account.title,
      description: dict.account.description,
    }),
  };
}

export default async function AccountPage() {
  const [dict, session] = await Promise.all([getDictionary(), getSession()]);
  const basePath = `/${dict.locale}`;

  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );

  return (
    <>
      <section className="border-b border-border">
        <Container size="sm">
          <div className="py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                align="center"
                eyebrow={dict.account.eyebrow}
                title={dict.account.title}
                description={dict.account.description}
              />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container size="sm">
          <Reveal>
            {session?.user?.email ? (
              <AccountPanel
                email={session.user.email}
                name={session.user.name ?? session.user.email}
                labels={{
                  signedInAs: dict.account.signedInAs,
                  signOut: dict.account.signOut,
                  signingOut: dict.account.signingOut,
                  signOutDesktop: dict.account.signOutDesktop,
                  revoking: dict.account.revoking,
                  revokeDone: dict.account.revokeDone,
                  revokeFailed: dict.account.revokeFailed,
                  errorGeneric: dict.register.errorGeneric,
                }}
              />
            ) : (
              <div className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
                <SignInForm
                  googleEnabled={googleEnabled}
                  redirectTo={`${basePath}/account`}
                  labels={{
                    email: dict.register.email,
                    password: dict.register.password,
                    submit: dict.account.signInSubmit,
                    submitting: dict.account.signInSubmitting,
                    google: dict.account.googleSignIn,
                    googleSubmitting: dict.register.googleSubmitting,
                    orDivider: dict.register.orDivider,
                    noAccount: dict.account.noAccount,
                    register: dict.register.submit,
                    errorGeneric: dict.register.errorGeneric,
                  }}
                />
              </div>
            )}
          </Reveal>

          <Reveal delay={0.08}>
            <p className="mt-6 text-center text-sm text-fg-muted">
              {dict.account.noAccount}{" "}
              <Link
                href={`${basePath}/register`}
                className="text-accent underline underline-offset-4 transition-colors hover:text-accent-hover"
              >
                {dict.register.submit}
              </Link>
            </p>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
