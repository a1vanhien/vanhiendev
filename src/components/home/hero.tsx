import { ArrowRight, Download, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GithubIcon, LinkedinIcon } from "@/components/shared/brand-icons";
import { Reveal } from "@/components/shared/reveal";
import { UploadAwareImage } from "@/components/shared/upload-aware-image";

export interface HeroStat {
  label: string;
  value: string | number;
}

export interface HeroProps {
  /** The owner's full name. */
  name: string;
  /** The owner's job title. */
  title: string;
  /** A one-paragraph introduction. */
  bio: string;
  /** The avatar image URL, if one has been uploaded. */
  avatarUrl?: string | null;
  /** Whether the owner is open to new work. */
  availableForWork?: boolean;
  /** The locale prefix for links, e.g. `/vi`. */
  basePath: string;
  /** The label of the "available for work" badge. */
  availableLabel: string;
  /** The labels of the primary calls to action. */
  labels: {
    viewProjects: string;
    contactMe: string;
  };
  /** The social links, rendered under the buttons. */
  socials: { label: string; href: string; icon: "github" | "linkedin" }[];
  /** The headline counters shown below the buttons. */
  stats: HeroStat[];
  /** The location of the owner, shown under the title. */
  location?: string | null;
  /** The URL of the résumé, if one is set. */
  resumeUrl?: string | null;
}

/**
 * The home-page hero.
 *
 * The layout is deliberately asymmetric: a two-column grid with the copy on
 * the left and a framed portrait on the right, plus a row of headline stats
 * that ground the introduction in facts rather than adjectives.
 */
export function Hero({
  name,
  title,
  bio,
  avatarUrl,
  availableForWork,
  basePath,
  availableLabel,
  labels,
  socials,
  stats,
  location,
  resumeUrl,
}: HeroProps) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section className="relative overflow-hidden border-b border-border">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(ellipse_60%_50%_at_15%_0%,var(--color-accent-soft),transparent_70%),radial-gradient(ellipse_50%_45%_at_95%_20%,var(--color-accent-soft),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.35] [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:56px_56px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent_75%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
        <div className="grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-28">
          {/* ----------------------------------------------------------------
              Copy
              ---------------------------------------------------------------- */}
          <div className="flex flex-col gap-7">
            {availableForWork ? (
              <Reveal>
                <Badge variant="accent" className="w-fit">
                  <span className="mr-1.5 inline-block size-1.5 animate-pulse rounded-full bg-accent" />
                  {availableLabel}
                </Badge>
              </Reveal>
            ) : null}

            <Reveal delay={0.05}>
              <div className="flex flex-col gap-4">
                <h1 className="text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                  {name}
                </h1>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p className="text-xl text-fg-muted sm:text-2xl">{title}</p>

                  {location ? (
                    <>
                      <span aria-hidden="true" className="text-fg-subtle">
                        ·
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm text-fg-subtle">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {location}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="max-w-xl text-lg leading-relaxed text-fg-muted">{bio}</p>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg" asChild>
                  <Link href={`${basePath}/projects`}>
                    {labels.viewProjects}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>

                <Button size="lg" variant="secondary" asChild>
                  <Link href={`${basePath}/contact`}>{labels.contactMe}</Link>
                </Button>

                {resumeUrl ? (
                  <Button size="lg" variant="ghost" asChild>
                    <a href={resumeUrl} target="_blank" rel="noreferrer noopener">
                      <Download className="size-4" aria-hidden="true" />
                      CV
                    </a>
                  </Button>
                ) : null}
              </div>
            </Reveal>

            {/* Socials */}
            {socials.length > 0 ? (
              <Reveal delay={0.2}>
                <ul className="flex items-center gap-2 pt-1">
                  {socials.map((social) => (
                    <li key={social.href}>
                      <a
                        href={social.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={social.label}
                        className="inline-flex size-9 items-center justify-center rounded-pill border border-border bg-surface text-fg-muted transition-colors hover:border-accent/50 hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                      >
                        {social.icon === "github" ? (
                          <GithubIcon className="size-4" />
                        ) : (
                          <LinkedinIcon className="size-4" />
                        )}
                      </a>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}

            {/* Headline stats */}
            {stats.length > 0 ? (
              <Reveal delay={0.25}>
                <dl className="mt-2 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t border-border pt-6 sm:grid-cols-4">
                  {stats.map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-0.5">
                      <dt className="text-xs uppercase tracking-wide text-fg-subtle">
                        {stat.label}
                      </dt>
                      <dd className="text-2xl font-bold tracking-tight">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            ) : null}
          </div>

          {/* ----------------------------------------------------------------
              Portrait
              ---------------------------------------------------------------- */}
          <Reveal delay={0.15} direction="left">
            <div className="flex justify-center lg:justify-end">
              <div className="relative">
                {/* Decorative frame */}
                <div
                  aria-hidden="true"
                  className="absolute -inset-3 rounded-[2rem] border border-accent/20 bg-gradient-to-br from-accent/10 via-transparent to-transparent"
                />

                <div className="relative overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-card">
                  {avatarUrl ? (
                    <UploadAwareImage
                      src={avatarUrl}
                      alt={`${name} — portrait`}
                      width={480}
                      height={560}
                      priority
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div
                      aria-hidden="true"
                      className="flex aspect-[6/7] w-full items-center justify-center bg-gradient-to-br from-accent/15 via-surface to-surface text-7xl font-bold text-fg-subtle"
                    >
                      {initials}
                    </div>
                  )}

                  {/* Accent bar */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-accent via-accent-hover to-transparent"
                  />
                </div>

                {/* Floating badge */}
                <div
                  className="absolute -bottom-4 -left-4 hidden items-center gap-2 rounded-pill border border-border bg-surface px-4 py-2.5 shadow-card sm:inline-flex"
                >
                  <span className="inline-flex size-7 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-medium">{title}</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
