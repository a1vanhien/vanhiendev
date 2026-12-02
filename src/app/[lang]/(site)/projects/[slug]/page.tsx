import { ArrowLeft, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { UploadAwareImage } from "@/components/shared/upload-aware-image";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getProjectBySlug, getPublishedProjects } from "@/lib/queries/projects";
import { DatabaseUnavailableError } from "@/lib/db/errors";
import { buildOpenGraph } from "@/lib/seo/metadata";

interface ProjectDetailPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectDetailPageProps) {
  const { lang, slug } = await params;
  const project = await getProjectBySlug(slug);
  const locale = lang === "vi" ? "vi" : "en";

  if (!project) return { title: "Project" };

  return {
    title: project.seoTitle ?? project.title,
    description: project.seoDescription ?? project.summary,
    alternates: {
      canonical: `/${locale}/projects/${slug}`,
      languages: {
        en: `/en/projects/${slug}`,
        vi: `/vi/projects/${slug}`,
      },
    },
    openGraph: buildOpenGraph({
      locale,
      path: `/${locale}/projects/${slug}`,
      title: project.seoTitle ?? project.title,
      description: project.seoDescription ?? project.summary,
      type: "article",
      images: project.seoImageUrl
        ? [project.seoImageUrl]
        : project.thumbnailUrl
          ? [project.thumbnailUrl]
          : [],
    }),
  };
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug } = await params;
  const dict = await getDictionary();

  let project: Awaited<ReturnType<typeof getProjectBySlug>>;
  let allProjects: Awaited<ReturnType<typeof getPublishedProjects>>;

  try {
    [project, allProjects] = await Promise.all([
      getProjectBySlug(slug),
      getPublishedProjects(),
    ]);
  } catch (error) {
    // The database was unreachable. Two things would be wrong if we carried on:
    //
    //  1. `notFound()` would bake a permanent 404 page into the build output
    //     for a route that actually exists.
    //  2. The failed lookup would be cached by `unstable_cache`, so even a
    //     later, healthy request would keep receiving the "missing" answer.
    //
    // Letting the error propagate fails the build loudly instead, which is
    // the correct signal: the database must be reachable while building.
    if (error instanceof DatabaseUnavailableError) {
      console.error(
        `[project] "${slug}" could not be rendered because the database is unavailable.`,
      );
    }
    throw error;
  }

  if (!project) {
    notFound();
  }

  const basePath = `/${dict.locale}`;
  const others = allProjects.filter((item) => item.slug !== project.slug).slice(0, 3);

  return (
    <>
      {/* Header */}
      <section className="border-b border-border">
        <Container size="lg">
          <div className="flex flex-col gap-6 py-12 sm:py-16">
            <Link
              href={`${basePath}/projects`}
              className="inline-flex w-fit items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {dict.common.backToHome === "Về trang chủ"
                ? "Tất cả dự án"
                : "All projects"}
            </Link>

            <Reveal>
              <div className="flex flex-col gap-4">
                <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                  {project.title}
                </h1>
                <p className="max-w-2xl text-lg text-fg-muted">{project.summary}</p>
              </div>
            </Reveal>

            {project.skills.length > 0 ? (
              <Reveal delay={0.1}>
                <ul className="flex flex-wrap gap-1.5">
                  {project.skills.map((link) => (
                    <li key={link.skill.id}>
                      <Badge variant="outline">{link.skill.name}</Badge>
                    </li>
                  ))}
                </ul>
              </Reveal>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {project.githubUrl ? (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                >
                  {dict.common.source}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-pill border border-border bg-surface px-4 text-sm font-medium text-fg transition-colors hover:bg-surface-raised"
                >
                  {dict.common.liveDemo}
                  <ArrowUpRight className="size-4" aria-hidden="true" />
                </a>
              ) : null}
            </div>
          </div>
        </Container>
      </section>

      {/* Thumbnail */}
      {project.thumbnailUrl ? (
        <section className="py-10">
          <Container size="lg">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card border border-border bg-surface-raised">
              <UploadAwareImage
                src={project.thumbnailUrl}
                alt={`${project.title} preview`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1200px"
                className="object-cover"
              />
            </div>
          </Container>
        </section>
      ) : null}

      {/* Detail sections */}
      <section className="py-10">
        <Container size="lg">
          <div className="flex flex-col gap-12">
            {project.description ? (
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold tracking-tight">
                  {dict.projects.overviewTitle}
                </h2>
                <p className="max-w-3xl leading-relaxed text-fg-muted">{project.description}</p>
              </div>
            ) : null}

            {project.problem ? (
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold tracking-tight">
                  {dict.projects.problemTitle}
                </h2>
                <p className="max-w-3xl leading-relaxed text-fg-muted">{project.problem}</p>
              </div>
            ) : null}

            {project.solution ? (
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold tracking-tight">
                  {dict.projects.solutionTitle}
                </h2>
                <p className="max-w-3xl leading-relaxed text-fg-muted">{project.solution}</p>
              </div>
            ) : null}

            {project.features.length > 0 ? (
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-bold tracking-tight">
                  {dict.projects.featuresTitle}
                </h2>
                <ul className="grid max-w-3xl gap-2 sm:grid-cols-2">
                  {project.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-fg-muted">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </Container>
      </section>

      {/* Gallery */}
      {project.images.length > 0 ? (
        <section className="border-t border-border py-12">
          <Container size="lg">
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold tracking-tight">
                {dict.projects.galleryTitle}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {project.images.map((image) => (
                  <div
                    key={image.id}
                    className="relative aspect-[16/9] w-full overflow-hidden rounded-card border border-border bg-surface-raised"
                  >
                    <UploadAwareImage
                      src={image.url}
                      alt={image.alt}
                      fill
                      sizes="(max-width: 640px) 100vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </Container>
        </section>
      ) : null}

      {/* Other projects */}
      {others.length > 0 ? (
        <section className="border-t border-border py-12">
          <Container size="lg">
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold tracking-tight">{dict.projects.otherProjects}</h2>
              <ul className="grid gap-3 sm:grid-cols-3">
                {others.map((other) => (
                  <li key={other.id}>
                    <Link
                      href={`${basePath}/projects/${other.slug}`}
                      className="flex h-full flex-col gap-1 rounded-card border border-border bg-surface p-4 transition-colors hover:border-accent/50"
                    >
                      <span className="font-medium text-fg">{other.title}</span>
                      <span className="line-clamp-2 text-sm text-fg-muted">{other.summary}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
