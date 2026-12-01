import { Mail, MapPin, Phone } from "lucide-react";
import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { SocialLinks, type SocialLink } from "@/components/shared/social-links";
import { EmptyState } from "@/components/ui/empty-state";
import { ContactForm } from "./contact-form";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getProfile } from "@/lib/queries/profile";
import { getSiteSettings } from "@/lib/queries/settings";
import { buildOpenGraph } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.meta.contactTitle,
    description: dict.meta.contactDescription,
    alternates: {
      canonical: `/${dict.locale}/contact`,
      languages: { en: "/en/contact", vi: "/vi/contact" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/contact`,
      title: dict.meta.contactTitle,
      description: dict.meta.contactDescription,
    }),
  };
}

export default async function ContactPage() {
  const [dict, profile, settings] = await Promise.all([
    getDictionary(),
    getProfile(),
    getSiteSettings(),
  ]);

  const allowForm = settings?.allowContactForm ?? true;

  const socials: SocialLink[] = [
    profile?.githubUrl
      ? { label: "GitHub", href: profile.githubUrl, icon: "github" }
      : null,
    profile?.linkedinUrl
      ? { label: "LinkedIn", href: profile.linkedinUrl, icon: "linkedin" }
      : null,
    profile?.email
      ? { label: dict.contact.emailLabelLink, href: `mailto:${profile.email}`, icon: "email" }
      : null,
  ].filter((link): link is SocialLink => link !== null);

  const details = [
    profile?.email
      ? {
          icon: Mail,
          label: dict.contact.emailLabelLink,
          value: profile.email,
          href: `mailto:${profile.email}`,
        }
      : null,
    profile?.phone
      ? {
          icon: Phone,
          label: dict.contact.phoneLabel,
          value: profile.phone,
          href: `tel:${profile.phone}`,
        }
      : null,
    profile?.location
      ? {
          icon: MapPin,
          label: dict.contact.locationLabel,
          value: profile.location,
          href: undefined,
        }
      : null,
  ].filter((item): item is NonNullable<typeof item> => item !== null);

  return (
    <>
      <section className="border-b border-border">
        <Container size="lg">
          <div className="py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                eyebrow={dict.contact.eyebrow}
                title={dict.contact.title}
                description={dict.contact.description}
              />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container size="lg">
          <div className="grid gap-12 lg:grid-cols-[1.4fr_0.6fr]">
            <Reveal>
              {allowForm ? (
                <ContactForm
                  labels={{
                    formTitle: dict.contact.formTitle,
                    nameLabel: dict.contact.nameLabel,
                    emailLabel: dict.contact.emailLabel,
                    subjectLabel: dict.contact.subjectLabel,
                    messageLabel: dict.contact.messageLabel,
                    namePlaceholder: dict.contact.namePlaceholder,
                    emailPlaceholder: dict.contact.emailPlaceholder,
                    subjectPlaceholder: dict.contact.subjectPlaceholder,
                    messagePlaceholder: dict.contact.messagePlaceholder,
                    optional: dict.common.optional,
                    submit: dict.contact.submit,
                    sending: dict.contact.sending,
                    successTitle: dict.contact.successTitle,
                    successDescription: dict.contact.successDescription,
                    errorTitle: dict.contact.errorTitle,
                    errorDescription: dict.contact.errorDescription,
                    nameRequired: dict.contact.nameRequired,
                    emailRequired: dict.contact.emailRequired,
                    messageRequired: dict.contact.messageRequired,
                    messageTooShort: dict.contact.messageTooShort,
                  }}
                />
              ) : (
                <EmptyState
                  title={dict.contact.formDisabledTitle}
                  description={dict.contact.formDisabledDescription}
                />
              )}
            </Reveal>

            <Reveal delay={0.1}>
              <div className="flex flex-col gap-8">
                {details.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    <h2 className="text-lg font-bold tracking-tight">
                      {dict.contact.detailsTitle}
                    </h2>
                    <ul className="flex flex-col gap-3">
                      {details.map((detail) => (
                        <li key={detail.label} className="flex items-center gap-3">
                          <detail.icon
                            className="size-4 shrink-0 text-accent"
                            aria-hidden="true"
                          />
                          <span className="text-sm">
                            <span className="block text-fg-subtle">{detail.label}</span>
                            {detail.href ? (
                              <a
                                href={detail.href}
                                className="text-fg transition-colors hover:text-accent"
                              >
                                {detail.value}
                              </a>
                            ) : (
                              <span className="text-fg">{detail.value}</span>
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {socials.length > 0 ? (
                  <div className="flex flex-col gap-3">
                    <h2 className="text-lg font-bold tracking-tight">
                      {dict.contact.socialTitle}
                    </h2>
                    <SocialLinks links={socials} showLabels size="md" />
                  </div>
                ) : null}
              </div>
            </Reveal>
          </div>
        </Container>
      </section>
    </>
  );
}
