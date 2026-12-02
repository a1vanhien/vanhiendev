import { GraduationCap, MapPin, Sparkles } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { SkillGroup } from "@/components/skills/skill-group";
import { ExperienceTimeline } from "@/components/experience/experience-timeline";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";
import { EmptyState } from "@/components/ui/empty-state";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getProfile } from "@/lib/queries/profile";
import { buildOpenGraph } from "@/lib/seo/metadata";
import { getSkills, getExperiences, getEducations, getCertificates } from "@/lib/queries/experience";
import { formatDateRange } from "@/lib/utils/format";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.meta.aboutTitle,
    description: dict.meta.aboutDescription,
    alternates: {
      canonical: `/${dict.locale}/about`,
      languages: { en: "/en/about", vi: "/vi/about" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/about`,
      title: dict.meta.aboutTitle,
      description: dict.meta.aboutDescription,
    }),
  };
}

export default async function AboutPage() {
  const [dict, profile, skills, experiences, educations, certificates] = await Promise.all([
    getDictionary(),
    getProfile(),
    getSkills(),
    getExperiences(),
    getEducations(),
    getCertificates(),
  ]);

  const locale = dict.locale;

  return (
    <>
      {/* Hero */}
      <section className="border-b border-border">
        <Container size="lg">
          <div className="flex flex-col gap-6 py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                eyebrow={dict.about.eyebrow}
                title={dict.about.title}
                description={profile?.shortBio ?? dict.home.profileBioFallback}
              />
            </Reveal>

            {profile ? (
              <Reveal delay={0.1}>
                <ul className="flex flex-wrap items-center gap-4 text-sm text-fg-muted">
                  {profile.location ? (
                    <li className="inline-flex items-center gap-1.5">
                      <MapPin className="size-4" aria-hidden="true" />
                      {profile.location}
                    </li>
                  ) : null}
                  {profile.yearsOfExperience > 0 ? (
                    <li className="inline-flex items-center gap-1.5">
                      <Sparkles className="size-4" aria-hidden="true" />
                      {profile.yearsOfExperience} {dict.about.yearsOfExperience}
                    </li>
                  ) : null}
                </ul>
              </Reveal>
            ) : null}
          </div>
        </Container>
      </section>

      {/* Story */}
      <section className="py-16">
        <Container size="lg">
          <div className="grid gap-10 lg:grid-cols-[0.4fr_1.6fr]">
            <Reveal>
              <h2 className="text-xl font-bold tracking-tight">{dict.about.storyTitle}</h2>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="flex flex-col gap-4 text-fg-muted">
                {profile?.bio ? (
                  <p>{profile.bio}</p>
                ) : (
                  <p>{dict.home.profileBioLongFallback}</p>
                )}
                {profile?.journey ? <p>{profile.journey}</p> : null}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Interests */}
      {profile?.interests && profile.interests.length > 0 ? (
        <section className="border-y border-border bg-surface/40 py-16">
          <Container size="lg">
            <div className="grid gap-8 lg:grid-cols-[0.4fr_1.6fr]">
              <Reveal>
                <h2 className="text-xl font-bold tracking-tight">
                  {dict.about.interestsTitle}
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <ul className="flex flex-wrap gap-2">
                  {profile.interests.map((interest) => (
                    <li key={interest}>
                      <Badge variant="accent">{interest}</Badge>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </Container>
        </section>
      ) : null}

      {/* Skills */}
      {skills.length > 0 ? (
        <section className="py-16">
          <Container size="lg">
            <div className="grid gap-8 lg:grid-cols-[0.4fr_1.6fr]">
              <Reveal>
                <h2 className="text-xl font-bold tracking-tight">
                  {dict.about.skillsTitle}
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <SkillGroup skills={skills} categoryLabels={dict.skills} />
              </Reveal>
            </div>
          </Container>
        </section>
      ) : null}

      {/* Experience */}
      <section className="border-y border-border bg-surface/40 py-16">
        <Container size="lg">
          <div className="grid gap-8 lg:grid-cols-[0.4fr_1.6fr]">
            <Reveal>
              <h2 className="text-xl font-bold tracking-tight">
                {dict.about.experienceTitle}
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
      <section className="py-16">
        <Container size="lg">
          <div className="grid gap-8 lg:grid-cols-[0.4fr_1.6fr]">
            <Reveal>
              <h2 className="text-xl font-bold tracking-tight">
                {dict.about.educationTitle}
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
                <EmptyState title={dict.about.noEducation} />
              )}
            </Reveal>
          </div>
        </Container>
      </section>

      {/* Certificates */}
      {certificates.length > 0 ? (
        <section className="border-t border-border py-16">
          <Container size="lg">
            <div className="grid gap-8 lg:grid-cols-[0.4fr_1.6fr]">
              <Reveal>
                <h2 className="text-xl font-bold tracking-tight">
                  {dict.about.certificatesTitle}
                </h2>
              </Reveal>
              <Reveal delay={0.1}>
                <ul className="flex flex-col gap-4">
                  {certificates.map((certificate) => (
                    <li
                      key={certificate.id}
                      className="rounded-card border border-border bg-surface p-4"
                    >
                      <p className="font-medium text-fg">{certificate.name}</p>
                      <p className="text-sm text-fg-muted">{certificate.issuer}</p>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
