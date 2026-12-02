import { ArrowRight, Download, MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GithubIcon, LinkedinIcon } from "@/components/shared/brand-icons";
import { Reveal } from "@/components/shared/reveal";
import { AuroraBackground } from "@/components/shared/aurora-background";
import { Counter } from "@/components/shared/counter";
import { TiltCard } from "@/components/shared/tilt-card";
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
 *
 * The background is an animated aurora — three blurred colour fields that
 * drift slowly behind a faint grid. The name is rendered with the gradient
 * text effect, and the headline counters count up when they scroll into
 * view.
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
    <section className="border-border relative overflow-hidden border-b">
      {/* Ambient background */}
      <AuroraBackground />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent_75%)] [background-size:56px_56px] opacity-[0.35]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-6 sm:px-8">
        <div className="grid items-center gap-14 py-16 sm:py-24 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16 lg:py-28">
          {/* ----------------------------------------------------------------
              Copy
              ---------------------------------------------------------------- */}
          <div className="flex flex-col gap-7">
            {availableForWork ? (
              <Reveal>
                <Badge variant="accent" className="glow-soft w-fit">
                  <span className="bg-accent mr-1.5 inline-block size-1.5 animate-pulse rounded-full" />
                  {availableLabel}
                </Badge>
              </Reveal>
            ) : null}

            <Reveal delay={0.05}>
              <div className="flex flex-col gap-4">
                <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl lg:text-6xl">
                  <span className="text-gradient">{name}</span>
                </h1>

                <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                  <p className="text-fg-muted text-xl sm:text-2xl">{title}</p>

                  {location ? (
                    <>
                      <span aria-hidden="true" className="text-fg-subtle">
                        ·
                      </span>
                      <span className="text-fg-subtle inline-flex items-center gap-1.5 text-sm">
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {location}
                      </span>
                    </>
                  ) : null}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="text-fg-muted max-w-xl text-lg leading-relaxed">{bio}</p>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="flex flex-wrap items-center gap-3">
                <Button size="lg" asChild className="shine shine-strong glow-accent">
                  <Link href={`${basePath}/projects`}>
                    {labels.viewProjects}
                    <ArrowRight
                      className="size-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </Link>
                </Button>

                <Button size="lg" variant="secondary" asChild className="shine">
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
                        className="rounded-pill border-border bg-surface/60 text-fg-muted hover:border-accent/50 hover:bg-accent-soft hover:text-accent focus-visible:outline-accent inline-flex size-9 items-center justify-center border backdrop-blur-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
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
                <dl className="border-border mt-2 grid max-w-lg grid-cols-2 gap-x-6 gap-y-5 border-t pt-6 sm:grid-cols-4">
                  {stats.map((stat) => (
                    <div key={stat.label} className="flex flex-col gap-0.5">
                      <dt className="text-fg-subtle text-xs tracking-wide uppercase">
                        {stat.label}
                      </dt>
                      <dd className="text-2xl font-bold tracking-tight">
                        {typeof stat.value === "number" ? (
                          <Counter value={stat.value} />
                        ) : (
                          stat.value
                        )}
                      </dd>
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
              <TiltCard maxTilt={6} className="w-full max-w-sm">
                <div className="float-slow relative">
                  {/* Animated gradient frame */}
                  <div
                    aria-hidden="true"
                    className="conic-ring absolute -inset-3 rounded-[2rem] opacity-70 blur-[1px]"
                  />
                  <div
                    aria-hidden="true"
                    className="border-accent/20 from-accent/10 absolute -inset-3 rounded-[2rem] border bg-gradient-to-br via-transparent to-transparent"
                  />

                  <div className="border-border bg-surface shadow-lift relative overflow-hidden rounded-[1.5rem] border">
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
                        className="from-accent/15 via-surface to-surface text-fg-subtle flex aspect-[6/7] w-full items-center justify-center bg-gradient-to-br text-7xl font-bold"
                      >
                        {initials}
                      </div>
                    )}

                    {/* Accent bar */}
                    <div
                      aria-hidden="true"
                      className="accent-gradient absolute inset-x-0 bottom-0 h-1"
                    />
                  </div>

                  {/* Floating badge */}
                  <div className="glass float-slow rounded-pill border-border bg-surface shadow-card absolute -bottom-4 -left-4 hidden items-center gap-2 border px-4 py-2.5 sm:inline-flex">
                    <span className="bg-accent-soft text-accent inline-flex size-7 items-center justify-center rounded-full">
                      <Sparkles className="size-3.5" aria-hidden="true" />
                    </span>
                    <span className="text-xs font-medium">{title}</span>
                  </div>
                </div>
              </TiltCard>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
