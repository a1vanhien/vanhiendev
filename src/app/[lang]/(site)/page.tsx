import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { GithubIcon, LinkedinIcon } from "@/components/shared/brand-icons";
import { ProjectCard } from "@/components/projects/project-card";
import { PostCard } from "@/components/blog/post-card";
import { SkillGroup } from "@/components/skills/skill-group";
import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getProfile } from "@/lib/queries/profile";
import { getFeaturedProjects } from "@/lib/queries/projects";
import { getLatestPosts } from "@/lib/queries/blog";
import { getSkills, getExperiences } from "@/lib/queries/experience";
import { buildOpenGraph } from "@/lib/seo/metadata";

/**
 * Metadata for the home page.
 *
 * The root layout already sets the canonical URL for `/{locale}`, but the
 * home page needs its own description and Open Graph URL per language.
 */
export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  const locale = dict.locale;

  return {
    description: dict.meta.siteDescription,
    alternates: {
      canonical: `/${locale}`,
      languages: { en: "/en", vi: "/vi" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}`,
      title: "Developer Portfolio",
      description: dict.meta.siteDescription,
    }),
  };
}

export default async function HomePage() {
  const [dict, profile, projects, posts, skills, experiences] = await Promise.all([
    getDictionary(),
    getProfile(),
    getFeaturedProjects(3),
    getLatestPosts(3),
    getSkills(),
    getExperiences(),
  ]);

  const locale = dict.locale;
  const basePath = `/${locale}`;

  return (
    <>
      {/* -------------------------------------------------------------------
          Hero
      ------------------------------------------------------------------- */}
      <section className="relative overflow-hidden border-b border-border">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-60 [background-image:radial-gradient(ellipse_at_top,var(--color-accent-soft),transparent_60%)]"
        />

        <Container size="lg">
          <div className="grid gap-12 py-20 sm:py-28 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:py-32">
            <Reveal>
              <div className="flex flex-col gap-6">
                {profile?.availableForWork ? (
                  <Badge variant="accent" className="w-fit">
                    <span className="mr-1.5 inline-block size-1.5 rounded-full bg-accent" />
                    {dict.home.availableForWork}
                  </Badge>
                ) : null}

                <div className="flex flex-col gap-4">
                  <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                    {profile?.fullName ?? dict.home.profileNameFallback}
                  </h1>
                  <p className="text-xl text-fg-muted sm:text-2xl">
                    {profile?.title ?? dict.home.profileTitleFallback}
                  </p>
                </div>

                <p className="max-w-xl text-lg text-fg-muted">
                  {profile?.shortBio ?? dict.home.profileBioFallback}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Button size="lg" asChild>
                    <Link href={`${basePath}/projects`}>
                      {dict.home.viewProjects}
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>

                  <Button size="lg" variant="secondary" asChild>
                    <Link href={`${basePath}/contact`}>{dict.home.contactMe}</Link>
                  </Button>
                </div>

                <ul className="flex items-center gap-4 pt-2">
                  {profile?.githubUrl ? (
                    <li>
                      <a
                        href={profile.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
                      >
                        <GithubIcon className="size-4" />
                        GitHub
                      </a>
                    </li>
                  ) : null}
                  {profile?.linkedinUrl ? (
                    <li>
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-sm text-fg-muted transition-colors hover:text-fg"
                      >
                        <LinkedinIcon className="size-4" />
                        LinkedIn
                      </a>
                    </li>
                  ) : null}
                </ul>
              </div>
            </Reveal>

            <Reveal delay={0.15} direction="left">
              <div className="flex justify-center lg:justify-end">
                {profile?.avatarUrl ? (
                  <Image
                    src={profile.avatarUrl}
                    alt={`${profile.fullName} — portrait`}
                    width={320}
                    height={320}
                    priority
                    className="size-64 rounded-full border border-border object-cover shadow-card sm:size-80"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="flex size-64 items-center justify-center rounded-full border border-dashed border-border bg-surface text-5xl font-bold text-fg-subtle sm:size-80"
                  >
                    {(profile?.fullName ?? "YN")
                      .split(" ")
                      .map((part) => part[0])
                      .join("")
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------------------
          About preview
      ------------------------------------------------------------------- */}
      <section id="about" className="py-20">
        <Container size="lg">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <SectionHeading
                eyebrow={dict.home.aboutEyebrow}
                title={dict.home.aboutTitle}
              />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="flex flex-col gap-5 text-fg-muted">
                <p>{profile?.bio ?? dict.home.profileBioLongFallback}</p>
                <div>
                  <Link
                    href={`${basePath}/about`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                  >
                    {dict.home.aboutCta}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------------------
          Skills
      ------------------------------------------------------------------- */}
      {skills.length > 0 ? (
        <section id="skills" className="border-y border-border bg-surface/40 py-20">
          <Container size="lg">
            <Reveal>
              <SectionHeading
                eyebrow={dict.home.skillsEyebrow}
                title={dict.home.skillsTitle}
                description={dict.home.skillsDescription}
              />
            </Reveal>

            <div className="mt-10">
              <SkillGroup skills={skills} categoryLabels={dict.skills} />
            </div>
          </Container>
        </section>
      ) : null}

      {/* -------------------------------------------------------------------
          Featured projects
      ------------------------------------------------------------------- */}
      <section id="projects" className="py-20">
        <Container size="lg">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <SectionHeading
                eyebrow={dict.home.projectsEyebrow}
                title={dict.home.projectsTitle}
                description={dict.home.projectsDescription}
              />
            </Reveal>

            <Link
              href={`${basePath}/projects`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
            >
              {dict.home.projectsCta}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.08}>
                <ProjectCard
                  project={project}
                  basePath={basePath}
                  labels={{ source: dict.common.source, liveDemo: dict.common.liveDemo }}
                />
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* -------------------------------------------------------------------
          Experience
      ------------------------------------------------------------------- */}
      {experiences.length > 0 ? (
        <section id="experience" className="border-y border-border bg-surface/40 py-20">
          <Container size="lg">
            <Reveal>
              <SectionHeading
                eyebrow={dict.home.experienceEyebrow}
                title={dict.home.experienceTitle}
              />
            </Reveal>

            <div className="mt-10">
              <ExperienceTimeline experiences={experiences} locale={locale} />
            </div>
          </Container>
        </section>
      ) : null}

      {/* -------------------------------------------------------------------
          Latest posts
      ------------------------------------------------------------------- */}
      {posts.length > 0 ? (
        <section id="blog" className="py-20">
          <Container size="lg">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <Reveal>
                <SectionHeading
                  eyebrow={dict.home.blogEyebrow}
                  title={dict.home.blogTitle}
                  description={dict.home.blogDescription}
                />
              </Reveal>

              <Link
                href={`${basePath}/blog`}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
              >
                {dict.home.blogCta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <Reveal key={post.id} delay={index * 0.08}>
                  <PostCard
                    post={post}
                    locale={locale}
                    basePath={basePath}
                    minReadLabel={dict.common.minRead}
                  />
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      ) : null}

      {/* -------------------------------------------------------------------
          Contact CTA
      ------------------------------------------------------------------- */}
      <section id="contact-cta" className="py-20">
        <Container size="md">
          <Reveal>
            <div className="flex flex-col items-center gap-6 rounded-card border border-border bg-surface p-10 text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {dict.home.ctaTitle}
              </h2>
              <p className="max-w-xl text-fg-muted">{dict.home.ctaDescription}</p>
              <Button size="lg" asChild>
                <Link href={`${basePath}/contact`}>{dict.home.ctaButton}</Link>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
