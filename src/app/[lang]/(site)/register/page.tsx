import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildOpenGraph } from "@/lib/seo/metadata";
import { RegisterForm } from "./register-form";
import type { Metadata } from "next";

/**
 * The registration page.
 *
 * A visitor creates an account here; the desktop application then signs in
 * with the same credentials during the browser hand-off.
 */

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.register.title,
    description: dict.register.description,
    alternates: {
      canonical: `/${dict.locale}/register`,
      languages: { en: "/en/register", vi: "/vi/register" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/register`,
      title: dict.register.title,
      description: dict.register.description,
    }),
  };
}

export default async function RegisterPage() {
  const dict = await getDictionary();
  const basePath = `/${dict.locale}`;

  // The Google button only makes sense when the provider is configured.
  const googleEnabled = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET,
  );

  return (
    <>
      <section className="border-b border-border">
        <Container size="md">
          <div className="py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                align="center"
                eyebrow={dict.register.eyebrow}
                title={dict.register.title}
                description={dict.register.description}
              />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container size="sm">
          <Reveal>
            <div className="rounded-card border border-border bg-surface p-6 shadow-card sm:p-8">
              <RegisterForm
                googleEnabled={googleEnabled}
                redirectTo={`${basePath}/products/hien-monitor`}
                labels={{
                  name: dict.register.name,
                  email: dict.register.email,
                  password: dict.register.password,
                  submit: dict.register.submit,
                  submitting: dict.register.submitting,
                  google: dict.register.google,
                  googleSubmitting: dict.register.googleSubmitting,
                  orDivider: dict.register.orDivider,
                  haveAccount: dict.register.haveAccount,
                  signIn: dict.register.signIn,
                  errorGeneric: dict.register.errorGeneric,
                  errorEmailTaken: dict.register.errorEmailTaken,
                  success: dict.register.success,
                }}
              />
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="mt-6 text-center text-sm text-fg-muted">
              {dict.register.haveAccount}{" "}
              <Link
                href={`${basePath}/login`}
                className="text-accent underline underline-offset-4 transition-colors hover:text-accent-hover"
              >
                {dict.register.signIn}
              </Link>
            </p>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
