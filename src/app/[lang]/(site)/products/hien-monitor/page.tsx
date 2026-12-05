import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { buildOpenGraph } from "@/lib/seo/metadata";
import type { Metadata } from "next";

/**
 * The product page for the desktop application.
 *
 * The desktop app opens this page when the signed-in account has no
 * entitlement yet — it is the "get access" destination of the sign-in flow.
 */

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.meta.hienMonitorTitle,
    description: dict.meta.hienMonitorDescription,
    alternates: {
      canonical: `/${dict.locale}/products/hien-monitor`,
      languages: {
        en: "/en/products/hien-monitor",
        vi: "/vi/products/hien-monitor",
      },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/products/hien-monitor`,
      title: dict.meta.hienMonitorTitle,
      description: dict.meta.hienMonitorDescription,
    }),
  };
}

const FEATURE_KEYS = ["script", "local", "voice", "motion"] as const;

export default async function HienMonitorPage() {
  const dict = await getDictionary();
  const basePath = `/${dict.locale}`;

  return (
    <>
      <section className="border-b border-border">
        <Container size="lg">
          <div className="py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                eyebrow={dict.hienMonitor.eyebrow}
                title={dict.hienMonitor.title}
                description={dict.hienMonitor.description}
              />
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href={`${basePath}/register`}
                  className="inline-flex h-11 items-center justify-center rounded-pill bg-accent px-6 text-sm font-medium text-white shadow-card transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {dict.hienMonitor.cta}
                </Link>
                <Link
                  href="/login"
                  className="inline-flex h-11 items-center justify-center rounded-pill border border-border bg-surface px-6 text-sm font-medium text-fg transition-colors hover:border-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {dict.hienMonitor.ctaSecondary}
                </Link>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container size="lg">
          <Reveal>
            <SectionHeading level={2} title={dict.hienMonitor.featuresTitle} />
          </Reveal>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            {FEATURE_KEYS.map((key, index) => (
              <Reveal key={key} delay={index * 0.06}>
                <div className="h-full rounded-card border border-border bg-surface p-6 shadow-card">
                  <h3 className="text-lg font-semibold tracking-tight text-fg">
                    {dict.hienMonitor.features[key].title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                    {dict.hienMonitor.features[key].description}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-border bg-surface/40">
        <Container size="md">
          <div className="py-16">
            <Reveal>
              <SectionHeading
                level={2}
                align="center"
                title={dict.hienMonitor.pricingTitle}
                description={dict.hienMonitor.pricingDescription}
              />
            </Reveal>

            <Reveal delay={0.08}>
              <div className="mt-10 flex flex-col items-center gap-4">
                <Link
                  href={`${basePath}/register`}
                  className="inline-flex h-12 items-center justify-center rounded-pill bg-accent px-8 text-sm font-medium text-white shadow-card transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  {dict.hienMonitor.cta}
                </Link>
                <p className="text-xs text-fg-subtle">{dict.hienMonitor.platforms}</p>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container size="md">
          <Reveal>
            <SectionHeading level={2} title={dict.hienMonitor.faqTitle} />
          </Reveal>

          <div className="mt-10 flex flex-col gap-4">
            {(["login", "offline", "device"] as const).map((key, index) => (
              <Reveal key={key} delay={index * 0.06}>
                <details className="group rounded-card border border-border bg-surface p-5 shadow-card">
                  <summary className="cursor-pointer list-none text-sm font-medium text-fg">
                    {dict.hienMonitor.faq[key].question}
                  </summary>
                  <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                    {dict.hienMonitor.faq[key].answer}
                  </p>
                </details>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
