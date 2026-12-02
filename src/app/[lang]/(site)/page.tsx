import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/layout/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { Reveal } from "@/components/shared/reveal";
import { Hero } from "@/components/home/hero";
import { ProjectCard } from "@/components/projects/project-card";
import { PostCard } from "@/components/blog/post-card";
import { SkillGroup } from "@/components/skills/skill-group";
import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getProfile } from "@/lib/queries/profile";
import { getFeaturedProjects, getPublishedProjectCount } from "@/lib/queries/projects";
import { getLatestPosts, getPublishedPostCount } from "@/lib/queries/blog";
import { getSkills, getExperiences } from "@/lib/queries/experience";
import { buildOpenGraph } from "@/lib/seo/metadata";
import { SITE_NAME } from "@/config/site";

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
      title: SITE_NAME,
      description: dict.meta.siteDescription,
    }),
  };
}

export default async function HomePage() {
  const [dict, profile, projects, posts, skills, experiences, projectCount, postCount] =
    await Promise.all([
      getDictionary(),
      getProfile(),
      getFeaturedProjects(3),
      getLatestPosts(3),
      getSkills(),
      getExperiences(),
      getPublishedProjectCount(),
      getPublishedPostCount(),
    ]);

  const locale = dict.locale;
  const basePath = `/${locale}`;

  const socials = [
    profile?.githubUrl
      ? { label: "GitHub", href: profile.githubUrl, icon: "github" as const }
      : null,
    profile?.linkedinUrl
      ? { label: "LinkedIn", href: profile.linkedinUrl, icon: "linkedin" as const }
      : null,
  ].filter((link): link is NonNullable<typeof link> => link !== null);

  const stats = [
    {
      label: dict.home.heroStats.years,
      value: profile?.yearsOfExperience ?? 0,
    },
    { label: dict.home.heroStats.projects, value: projectCount },
    { label: dict.home.heroStats.skills, value: skills.length },
    { label: dict.home.heroStats.posts, value: postCount },
  ];

  return (
    <>
      {/* -------------------------------------------------------------------
          Hero
      ------------------------------------------------------------------- */}
      <Hero
        name={profile?.fullName ?? dict.home.profileNameFallback}
        title={profile?.title ?? dict.home.profileTitleFallback}
        bio={profile?.shortBio ?? dict.home.profileBioFallback}
        avatarUrl={profile?.avatarUrl}
        availableForWork={profile?.availableForWork ?? false}
        basePath={basePath}
        availableLabel={dict.home.availableForWork}
        labels={{
          viewProjects: dict.home.viewProjects,
          contactMe: dict.home.contactMe,
        }}
        socials={socials}
        stats={stats}
        location={profile?.location}
        resumeUrl={profile?.resumeUrl}
      />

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
