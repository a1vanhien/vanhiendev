import { Briefcase } from "lucide-react";
import type { Locale } from "@/config/i18n";
import type { Experience } from "@/generated/prisma/client";
import { formatDateRange } from "@/lib/utils/format";

export interface ExperienceTimelineProps {
  experiences: Experience[];
  /** The active locale, used for the date range. */
  locale?: Locale;
}

/** Vertical timeline of employment history. */
export function ExperienceTimeline({ experiences, locale = "en" }: ExperienceTimelineProps) {
  if (experiences.length === 0) return null;

  return (
    <ol className="flex flex-col gap-8">
      {experiences.map((experience) => (
        <li key={experience.id} className="relative pl-12">
          <span
            aria-hidden="true"
            className="absolute left-0 top-1 flex size-9 items-center justify-center rounded-pill border border-border bg-surface text-accent"
          >
            <Briefcase className="size-4" />
          </span>

          <div className="flex flex-col gap-1.5">
            <div className="flex flex-wrap items-baseline gap-x-2">
              <h3 className="font-semibold tracking-tight">{experience.position}</h3>
              <span className="text-fg-muted">
                <span>@ </span>
                {experience.company}
              </span>
            </div>

            <p className="text-sm text-fg-subtle">
              {formatDateRange(
                experience.startDate,
                experience.endDate,
                experience.isCurrent,
                locale,
              )}
              {experience.location ? ` · ${experience.location}` : ""}
            </p>

            <p className="text-sm leading-relaxed text-fg-muted">{experience.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
