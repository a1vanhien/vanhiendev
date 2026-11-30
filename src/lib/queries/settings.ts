import "server-only";

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { logDatabaseUnavailable } from "@/lib/queries/helpers";
import { withDateFields } from "@/lib/utils/date";
import type { SiteSettings } from "@/generated/prisma/client";

export const SITE_SETTINGS_TAG = "settings";

/**
 * Read the single global settings row.
 *
 * Cached under the `settings` tag — invalidated by the admin settings action.
 *
 * Returns `null` when the database is unreachable (e.g. during `next build`
 * page-data collection on a machine without Postgres). The site then renders
 * with its built-in defaults instead of failing the build.
 */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings | null> => {
    try {
      const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
      if (!settings) return null;

      // Rehydrate the date fields — see `toDate` for why this is necessary.
      return withDateFields(settings, "createdAt", "updatedAt");
    } catch (error) {
      logDatabaseUnavailable("site settings", error);
      return null;
    }
  },
  ["site-settings"],
  { tags: [SITE_SETTINGS_TAG] },
);
