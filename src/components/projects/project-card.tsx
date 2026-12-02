import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { GithubIcon } from "@/components/shared/brand-icons";
import { UploadAwareImage } from "@/components/shared/upload-aware-image";
import type { ProjectListItem } from "@/lib/queries/projects";

export interface ProjectCardProps {
  project: ProjectListItem;
  /** The locale prefix for links, e.g. "/en". */
  basePath?: string;
  /** Translated labels for the footer links. */
  labels?: {
    source?: string;
    liveDemo?: string;
  };
}

export function ProjectCard({
  project,
  basePath = "/en",
  labels,
}: ProjectCardProps) {
  const sourceLabel = labels?.source ?? "Source";
  const demoLabel = labels?.liveDemo ?? "Live demo";

  return (
    <Card interactive variant="glow" className="group flex h-full flex-col overflow-hidden">
      <Link
        href={`${basePath}/projects/${project.slug}`}
        className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-raised">
          {project.thumbnailUrl ? (
            <UploadAwareImage
              src={project.thumbnailUrl}
              alt={`${project.title} preview`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <div
              aria-hidden="true"
              className="surface-gradient flex h-full items-center justify-center text-sm font-medium text-fg-subtle"
            >
              {project.title}
            </div>
          )}

          {/* Accent line that grows on hover */}
          <span
            aria-hidden="true"
            className="accent-gradient absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
          />
        </div>

        <div className="flex flex-1 flex-col gap-3 p-6">
          <h3 className="flex items-center gap-1.5 font-semibold tracking-tight transition-colors group-hover:text-accent">
            {project.title}
            <ArrowUpRight
              className="size-4 shrink-0 text-fg-subtle transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent"
              aria-hidden="true"
            />
          </h3>

          <p className="line-clamp-3 text-sm text-fg-muted">{project.summary}</p>

          {project.skills.length > 0 ? (
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-2">
              {project.skills.slice(0, 4).map((skill) => (
                <li key={skill.id}>
                  <Badge variant="outline">{skill.name}</Badge>
                </li>
              ))}
              {project.skills.length > 4 ? (
                <li>
                  <Badge variant="outline">+{project.skills.length - 4}</Badge>
                </li>
              ) : null}
            </ul>
          ) : null}
        </div>
      </Link>

      {project.githubUrl ? (
        <div className="flex items-center gap-3 border-t border-border px-6 py-3">
          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs text-fg-muted transition-colors hover:text-fg"
          >
            <GithubIcon className="size-3.5" />
            {sourceLabel}
          </a>
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs text-fg-muted transition-colors hover:text-fg"
            >
              {demoLabel}
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : null}
        </div>
      ) : null}
    </Card>
  );
}
