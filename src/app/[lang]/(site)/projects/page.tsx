import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { ProjectGrid } from "@/components/projects/project-grid";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getPublishedProjects } from "@/lib/queries/projects";
import { buildOpenGraph } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.meta.projectsTitle,
    description: dict.meta.projectsDescription,
    alternates: {
      canonical: `/${dict.locale}/projects`,
      languages: { en: "/en/projects", vi: "/vi/projects" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/projects`,
      title: dict.meta.projectsTitle,
      description: dict.meta.projectsDescription,
    }),
  };
}

export default async function ProjectsPage() {
  const [dict, projects] = await Promise.all([getDictionary(), getPublishedProjects()]);

  const basePath = `/${dict.locale}`;

  return (
    <>
      <section className="border-b border-border">
        <Container size="lg">
          <div className="py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                eyebrow={dict.projects.eyebrow}
                title={dict.projects.title}
                description={dict.projects.description}
              />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container size="lg">
          <ProjectGrid
            projects={projects}
            basePath={basePath}
            locale={dict.locale}
            labels={{
              filterBySkill: dict.projects.filterBySkill,
              allSkills: dict.projects.allSkills,
              emptyTitle: dict.projects.emptyTitle,
              emptyDescription: dict.projects.emptyDescription,
              source: dict.common.source,
              liveDemo: dict.common.liveDemo,
            }}
          />
        </Container>
      </section>
    </>
  );
}
