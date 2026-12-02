import { Badge } from "@/components/ui/badge";
import type { Skill } from "@/generated/prisma/client";

export interface SkillGroupProps {
  skills: Skill[];
  /** Translated category labels, keyed by the skill category slug. */
  categoryLabels?: Record<string, string>;
}

/** The order in which skill categories are rendered. */
const CATEGORY_ORDER = [
  "language",
  "framework",
  "runtime",
  "database",
  "devops",
  "tool",
  "other",
] as const;

/**
 * Groups skills by category and renders each group as a labelled row of tags.
 * Categories are rendered in a stable, meaningful order.
 */
export function SkillGroup({ skills, categoryLabels }: SkillGroupProps) {
  if (skills.length === 0) return null;

  const grouped = new Map<string, Skill[]>();
  for (const skill of skills) {
    const list = grouped.get(skill.category) ?? [];
    list.push(skill);
    grouped.set(skill.category, list);
  }

  const categories = [...grouped.keys()].sort(
    (a, b) =>
      CATEGORY_ORDER.indexOf(a as (typeof CATEGORY_ORDER)[number]) -
      CATEGORY_ORDER.indexOf(b as (typeof CATEGORY_ORDER)[number]),
  );

  return (
    <div className="flex flex-col gap-8">
      {categories.map((category) => (
        <div key={category} className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-6">
          <h3 className="shrink-0 text-sm font-semibold text-fg-muted sm:w-48">
            {categoryLabels?.[category] ?? category}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {(grouped.get(category) ?? []).map((skill) => (
              <li key={skill.id}>
                {skill.url ? (
                  <a
                    href={skill.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block"
                  >
                    <Badge
                      variant="default"
                      className="transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent"
                    >
                      {skill.name}
                    </Badge>
                  </a>
                ) : (
                  <Badge
                    variant="default"
                    className="transition-colors hover:border-accent/50 hover:bg-accent-soft hover:text-accent"
                  >
                    {skill.name}
                  </Badge>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
