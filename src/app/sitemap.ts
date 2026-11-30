import type { MetadataRoute } from "next";
import { getPublishedPostSlugs } from "@/lib/queries/blog";
import { getPublishedProjects } from "@/lib/queries/projects";
import { publicEnv } from "@/lib/env";

const STATIC_PATHS = ["", "/about", "/projects", "/experience", "/blog", "/contact"] as const;

/**
 * Dynamic sitemap.
 *
 * Public pages only — the admin area and unpublished content are excluded.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = publicEnv.siteUrl.replace(/\/$/, "");
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map((path) => ({
    url: `${baseUrl}${path}`,
    lastModified: now,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.7,
  }));

  try {
    const [projects, postSlugs] = await Promise.all([
      getPublishedProjects(),
      getPublishedPostSlugs(),
    ]);

    const projectEntries: MetadataRoute.Sitemap = projects.map((project) => ({
      url: `${baseUrl}/projects/${project.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

    const postEntries: MetadataRoute.Sitemap = postSlugs.map((slug) => ({
      url: `${baseUrl}/blog/${slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    return [...staticEntries, ...projectEntries, ...postEntries];
  } catch {
    // A sitemap must never break the deployment — return the static entries.
    return staticEntries;
  }
}
