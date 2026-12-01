"use client";

import { useMemo, useState } from "react";
import { ProjectCard } from "@/components/projects/project-card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils/cn";
import type { ProjectListItem } from "@/lib/queries/projects";

export interface ProjectGridProps {
  projects: ProjectListItem[];
  basePath: string;
  locale: "en" | "vi";
  labels: {
    filterBySkill: string;
    allSkills: string;
    emptyTitle: string;
    emptyDescription: string;
    source: string;
    liveDemo: string;
  };
}

/**
 * The projects grid with a client-side filter by technology.
 *
 * The filter is intentionally client-side: the full list is small enough to
 * ship in the HTML, which keeps filtering instant and the URL shareable
 * without a round-trip.
 */
export function ProjectGrid({ projects, basePath, labels }: ProjectGridProps) {
  const [activeSkill, setActiveSkill] = useState<string | null>(null);

  /** Every distinct technology used by the projects, with its usage count. */
  const skills = useMemo(() => {
    const counts = new Map<string, { name: string; count: number }>();

    for (const project of projects) {
      for (const skill of project.skills) {
        const existing = counts.get(skill.id);
        if (existing) {
          existing.count += 1;
        } else {
          counts.set(skill.id, { name: skill.name, count: 1 });
        }
      }
    }

    return [...counts.entries()]
      .map(([id, value]) => ({ id, ...value }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  }, [projects]);

  const visible = useMemo(
    () =>
      activeSkill
        ? projects.filter((project) => project.skills.some((skill) => skill.id === activeSkill))
        : projects,
    [projects, activeSkill],
  );

  return (
    <div className="flex flex-col gap-10">
      {skills.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-fg-muted">{labels.filterBySkill}</p>
          <ul className="flex flex-wrap gap-2">
            <li>
              <button
                type="button"
                onClick={() => setActiveSkill(null)}
                aria-pressed={activeSkill === null}
                className={cn(
                  "inline-flex h-8 items-center rounded-pill border px-3 text-xs font-medium transition-colors",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  activeSkill === null
                    ? "border-accent bg-accent-soft text-accent"
                    : "border-border bg-surface text-fg-muted hover:border-accent/50 hover:text-fg",
                )}
              >
                {labels.allSkills}
              </button>
            </li>
            {skills.map((skill) => (
              <li key={skill.id}>
                <button
                  type="button"
                  onClick={() => setActiveSkill(skill.id)}
                  aria-pressed={activeSkill === skill.id}
                  className={cn(
                    "inline-flex h-8 items-center rounded-pill border px-3 text-xs font-medium transition-colors",
                    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                    activeSkill === skill.id
                      ? "border-accent bg-accent-soft text-accent"
                      : "border-border bg-surface text-fg-muted hover:border-accent/50 hover:text-fg",
                  )}
                >
                  {skill.name}
                  <span className="ml-1.5 text-[10px] opacity-70">{skill.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {visible.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              basePath={basePath}
              labels={{ source: labels.source, liveDemo: labels.liveDemo }}
            />
          ))}
        </div>
      ) : (
        <EmptyState title={labels.emptyTitle} description={labels.emptyDescription} />
      )}
    </div>
  );
}
