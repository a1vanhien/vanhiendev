import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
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
import { getProfile } from "@/lib/queries/profile";
import { getFeaturedProjects } from "@/lib/queries/projects";
import { getLatestPosts } from "@/lib/queries/blog";
import { getSkills, getExperiences } from "@/lib/queries/experience";

export default async function HomePage() {
  const [profile, projects, posts, skills, experiences] = await Promise.all([
    getProfile(),
    getFeaturedProjects(3),
    getLatestPosts(3),
    getSkills(),
    getExperiences(),
  ]);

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
                    Available for work
                  </Badge>
                ) : null}

                <div className="flex flex-col gap-4">
                  <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
                    {profile?.fullName ?? "[Your Name]"}
                  </h1>
                  <p className="text-xl text-fg-muted sm:text-2xl">
                    {profile?.title ?? "Software Developer"}
                  </p>
                </div>

                <p className="max-w-xl text-lg text-fg-muted">
                  {profile?.shortBio ??
                    "Placeholder introduction. Replace this with a short description of who you are and what you build."}
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Button size="lg" asChild>
                    <Link href="/projects">
                      View Projects
                      <ArrowRight
                        className="size-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </Link>
                  </Button>

                  <Button size="lg" variant="secondary" asChild>
                    <Link href="/contact">Contact Me</Link>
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
              <SectionHeading eyebrow="About" title="A bit about me" />
            </Reveal>

            <Reveal delay={0.1}>
              <div className="flex flex-col gap-5 text-fg-muted">
                <p>
                  {profile?.bio ??
                    "Placeholder biography. Replace this with the long-form story of your background, your focus areas and how you work."}
                </p>
                <div>
                  <Link
                    href="/about"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                  >
                    Read the full story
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
                eyebrow="Skills"
                title="Technologies I work with"
                description="The tools and frameworks I reach for most often."
              />
            </Reveal>

            <div className="mt-10">
              <SkillGroup skills={skills} />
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
                eyebrow="Projects"
                title="Featured work"
                description="A selection of projects that show how I approach problems."
              />
            </Reveal>

            <Link
              href="/projects"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
            >
              View all projects
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project, index) => (
              <Reveal key={project.id} delay={index * 0.08}>
                <ProjectCard project={project} />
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
              <SectionHeading eyebrow="Experience" title="Where I have worked" />
            </Reveal>

            <div className="mt-10">
              <ExperienceTimeline experiences={experiences} />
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
                  eyebrow="Writing"
                  title="Latest from the blog"
                  description="Notes on engineering, architecture and the tools in between."
                />
              </Reveal>

              <Link
                href="/blog"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent transition-colors hover:text-accent-hover"
              >
                All articles
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {posts.map((post, index) => (
                <Reveal key={post.id} delay={index * 0.08}>
                  <PostCard post={post} />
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
                Have a project in mind?
              </h2>
              <p className="max-w-xl text-fg-muted">
                I am always happy to talk about new work, interesting problems and
                collaborations. Get in touch and I will get back to you.
              </p>
              <Button size="lg" asChild>
                <Link href="/contact">Get in touch</Link>
              </Button>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
