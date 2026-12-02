import { Award, GraduationCap } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import { EmptyState } from "@/components/ui/empty-state";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getExperiences, getEducations, getCertificates } from "@/lib/queries/experience";
import { formatDateRange } from "@/lib/utils/format";
import { buildOpenGraph } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.meta.experienceTitle,
    description: dict.meta.experienceDescription,
    alternates: {
      canonical: `/${dict.locale}/experience`,
      languages: { en: "/en/experience", vi: "/vi/experience" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/experience`,
      title: dict.meta.experienceTitle,
      description: dict.meta.experienceDescription,
    }),
  };
}

export default async function ExperiencePage() {
  const [dict, experiences, educations, certificates] = await Promise.all([
    getDictionary(),
    getExperiences(),
    getEducations(),
    getCertificates(),
  ]);

  const locale = dict.locale;

  return (
    <>
      <section className="border-b border-border">
        <Container size="lg">
          <div className="py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                eyebrow={dict.experience.eyebrow}
                title={dict.experience.title}
                description={dict.experience.description}
              />
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Work experience */}
      <section className="py-16">
        <Container size="lg">
          <div className="flex flex-col gap-8">
            <Reveal>
              <h2 className="text-xl font-bold tracking-tight">
                {dict.experience.workTitle}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              {experiences.length > 0 ? (
                <ExperienceTimeline experiences={experiences} locale={locale} />
              ) : (
                <EmptyState title={dict.experience.noExperience} />
              )}
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Education */}
      <section className="border-y border-border bg-surface/40 py-16">
        <Container size="lg">
          <div className="flex flex-col gap-8">
            <Reveal>
              <h2 className="text-xl font-bold tracking-tight">
                {dict.experience.educationTitle}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              {educations.length > 0 ? (
                <ul className="flex flex-col gap-6">
                  {educations.map((education) => (
                    <li key={education.id} className="relative pl-12">
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-0 flex size-9 items-center justify-center rounded-pill border border-border bg-surface text-accent"
                      >
                        <GraduationCap className="size-4" />
                      </span>
                      <div className="flex flex-col gap-1.5">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <h3 className="font-semibold tracking-tight">{education.degree}</h3>
                          <span className="text-fg-muted">
                            <span>@ </span>
                            {education.institution}
                          </span>
                        </div>
                        <p className="text-sm text-fg-subtle">
                          {formatDateRange(
                            education.startDate,
                            education.endDate,
                            false,
                            locale,
                          )}
                          {education.fieldOfStudy ? ` · ${education.fieldOfStudy}` : ""}
                        </p>
                        {education.description ? (
                          <p className="text-sm leading-relaxed text-fg-muted">
                            {education.description}
                          </p>
                        ) : null}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title={dict.experience.noEducation} />
              )}
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Certificates */}
      <section className="py-16">
        <Container size="lg">
          <div className="flex flex-col gap-8">
            <Reveal>
              <h2 className="text-xl font-bold tracking-tight">
                {dict.experience.certificatesTitle}
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              {certificates.length > 0 ? (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {certificates.map((certificate) => (
                    <li
                      key={certificate.id}
                      className="flex flex-col gap-2 rounded-card border border-border bg-surface p-5"
                    >
                      <div className="flex items-start gap-3">
                        <Award
                          className="mt-0.5 size-5 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <div className="flex flex-col gap-1">
                          <p className="font-medium text-fg">{certificate.name}</p>
                          <p className="text-sm text-fg-muted">
                            {dict.experience.issuedBy}: {certificate.issuer}
                          </p>
                          {certificate.credentialId ? (
                            <p className="text-xs text-fg-subtle">
                              {dict.experience.credentialId}: {certificate.credentialId}
                            </p>
                          ) : null}
                        </div>
                      </div>
                      {certificate.credentialUrl ? (
                        <a
                          href={certificate.credentialUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-medium text-accent transition-colors hover:text-accent-hover"
                        >
                          {dict.common.readMore}
                        </a>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState title={dict.experience.noCertificates} />
              )}
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
