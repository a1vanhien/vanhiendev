import type { MetadataRoute } from "next";
import { locales } from "@/config/i18n";
import { getPublishedPostSlugs } from "@/lib/queries/blog";
import { getPublishedProjects } from "@/lib/queries/projects";
import { publicEnv } from "@/lib/env";

const STATIC_PATHS = ["", "/about", "/projects", "/experience", "/blog", "/contact"] as const;

/**
 * Dynamic sitemap.
 *
 * Public pages only — the admin area and unpublished content are excluded.
 * Every page is listed once per locale, and each entry carries the
 * `alternates.languages` map so search engines can discover the translations.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = publicEnv.siteUrl.replace(/\/$/, "");
  const now = new Date();

  /** Build the alternates map for a locale-independent path. */
  const alternatesFor = (path: string) =>
    Object.fromEntries(
      locales.map((locale) => [locale, `${baseUrl}/${locale}${path}`]),
    );

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.flatMap((path) =>
    locales.map((locale) => ({
      url: `${baseUrl}/${locale}${path}`,
      lastModified: now,
      changeFrequency: path === "" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "" ? 1 : 0.7,
      alternates: {
        languages: alternatesFor(path),
      },
    })),
  );

  try {
    const [projects, postSlugs] = await Promise.all([
      getPublishedProjects(),
      getPublishedPostSlugs(),
    ]);

    const projectEntries: MetadataRoute.Sitemap = projects.flatMap((project) =>
      locales.map((locale) => ({
        url: `${baseUrl}/${locale}/projects/${project.slug}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: {
          languages: alternatesFor(`/projects/${project.slug}`),
        },
      })),
    );

    const postEntries: MetadataRoute.Sitemap = postSlugs.flatMap((slug) =>
      locales.map((locale) => ({
        url: `${baseUrl}/${locale}/blog/${slug}`,
        lastModified: now,
        changeFrequency: "monthly" as const,
        priority: 0.7,
        alternates: {
          languages: alternatesFor(`/blog/${slug}`),
        },
      })),
    );

    return [...staticEntries, ...projectEntries, ...postEntries];
  } catch {
    // A sitemap must never break the deployment — return the static entries.
    return staticEntries;
  }
}
