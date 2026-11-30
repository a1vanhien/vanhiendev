import "server-only";

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { logDatabaseUnavailable } from "@/lib/queries/helpers";
import type { Profile } from "@/generated/prisma/client";

export const PROFILE_TAG = "profile";

/**
 * Read the singleton profile row.
 *
 * Cached under the `profile` tag — invalidated by the admin profile action.
 * Returns `null` when the database is unreachable so the site can render with
 * built-in defaults instead of failing.
 */
export const getProfile = unstable_cache(
  async (): Promise<Profile | null> => {
    try {
      return await prisma.profile.findUnique({ where: { id: "default" } });
    } catch (error) {
      logDatabaseUnavailable("profile", error);
      return null;
    }
  },
  ["profile"],
  { tags: [PROFILE_TAG] },
);
