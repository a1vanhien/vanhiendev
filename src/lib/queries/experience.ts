import "server-only";

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { logDatabaseUnavailable } from "@/lib/queries/helpers";

export const SKILLS_TAG = "skills";
export const EXPERIENCE_TAG = "experience";

export const getSkills = unstable_cache(
  async () => {
    try {
      return await prisma.skill.findMany({
        orderBy: [{ category: "asc" }, { order: "asc" }],
      });
    } catch (error) {
      logDatabaseUnavailable("skills", error);
      return [];
    }
  },
  ["skills"],
  { tags: [SKILLS_TAG] },
);

export const getExperiences = unstable_cache(
  async () => {
    try {
      return await prisma.experience.findMany({
        where: { profileId: "default" },
        orderBy: [{ order: "asc" }, { startDate: "desc" }],
      });
    } catch (error) {
      logDatabaseUnavailable("experiences", error);
      return [];
    }
  },
  ["experiences"],
  { tags: [EXPERIENCE_TAG] },
);

export const getEducations = unstable_cache(
  async () => {
    try {
      return await prisma.education.findMany({
        where: { profileId: "default" },
        orderBy: [{ order: "asc" }, { startDate: "desc" }],
      });
    } catch (error) {
      logDatabaseUnavailable("educations", error);
      return [];
    }
  },
  ["educations"],
  { tags: [EXPERIENCE_TAG] },
);

export const getCertificates = unstable_cache(
  async () => {
    try {
      return await prisma.certificate.findMany({
        where: { profileId: "default" },
        orderBy: [{ order: "asc" }, { issueDate: "desc" }],
      });
    } catch (error) {
      logDatabaseUnavailable("certificates", error);
      return [];
    }
  },
  ["certificates"],
  { tags: [EXPERIENCE_TAG] },
);
