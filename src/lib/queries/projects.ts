import "server-only";

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { logDatabaseUnavailable, throwIfDatabaseUnavailable } from "@/lib/queries/helpers";
import { withDateFields } from "@/lib/utils/date";

export const PROJECTS_TAG = "projects";

export interface ProjectListItem {
  id: string;
  slug: string;
  title: string;
  summary: string;
  thumbnailUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  isFeatured: boolean;
  order: number;
  skills: { id: string; name: string; category: string }[];
}

const listSelect = {
  id: true,
  slug: true,
  title: true,
  summary: true,
  thumbnailUrl: true,
  githubUrl: true,
  liveUrl: true,
  isFeatured: true,
  order: true,
  skills: {
    select: { skill: { select: { id: true, name: true, category: true } } },
    orderBy: { order: "asc" },
  },
} as const;

function toListItem(project: {
  id: string;
  slug: string;
  title: string;
  summary: string;
  thumbnailUrl: string | null;
  githubUrl: string | null;
  liveUrl: string | null;
  isFeatured: boolean;
  order: number;
  skills: { skill: { id: string; name: string; category: string } }[];
}): ProjectListItem {
  return { ...project, skills: project.skills.map((link) => link.skill) };
}

/** Every published project, ordered for display. */
export const getPublishedProjects = unstable_cache(
  async (): Promise<ProjectListItem[]> => {
    try {
      const projects = await prisma.project.findMany({
        where: { isPublished: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        select: listSelect,
      });
      return projects.map(toListItem);
    } catch (error) {
      logDatabaseUnavailable("projects", error);
      return [];
    }
  },
  ["published-projects"],
  { tags: [PROJECTS_TAG] },
);

/**
 * The number of published projects.
 *
 * Used by the home-page hero, which shows a headline counter.
 */
export const getPublishedProjectCount = unstable_cache(
  async (): Promise<number> => {
    try {
      return await prisma.project.count({ where: { isPublished: true } });
    } catch (error) {
      logDatabaseUnavailable("project count", error);
      return 0;
    }
  },
  ["published-project-count"],
  { tags: [PROJECTS_TAG] },
);

/** The featured projects shown on the home page. */export const getFeaturedProjects = unstable_cache(
  async (limit = 3): Promise<ProjectListItem[]> => {
    try {
      const projects = await prisma.project.findMany({
        where: { isPublished: true, isFeatured: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
        take: limit,
        select: listSelect,
      });
      return projects.map(toListItem);
    } catch (error) {
      logDatabaseUnavailable("featured projects", error);
      return [];
    }
  },
  ["featured-projects"],
  { tags: [PROJECTS_TAG] },
);

/**
 * A single published project by slug, with its full detail and gallery.
 * Returns `null` when not found or when the database is unreachable.
 */
export const getProjectBySlug = unstable_cache(
  async (slug: string) => {
    try {
      const project = await prisma.project.findFirst({
        where: { slug, isPublished: true },
        include: {
          images: { orderBy: { order: "asc" } },
          skills: {
            select: { skill: { select: { id: true, name: true, category: true } } },
            orderBy: { order: "asc" },
          },
        },
      });

      if (!project) return null;

      // Rehydrate the date fields — see `toDate` for why this is necessary.
      return withDateFields(project, "createdAt", "updatedAt");
    } catch (error) {
      // A connectivity failure must NOT be reported as "not found": during
      // `next build` that would bake a permanent 404 page for a route that
      // actually exists.
      throwIfDatabaseUnavailable("project detail", error);
      logDatabaseUnavailable("project detail", error);
      return null;
    }
  },
  ["project-by-slug"],
  { tags: [PROJECTS_TAG] },
);
