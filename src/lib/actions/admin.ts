"use server";

import { revalidatePath, revalidateTag } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdminAction } from "@/lib/auth-guards";
import { BLOG_TAG } from "@/lib/queries/blog";
import { PROJECTS_TAG } from "@/lib/queries/projects";
import { PROFILE_TAG } from "@/lib/queries/profile";
import { SITE_SETTINGS_TAG } from "@/lib/queries/settings";
import {
  type AdminActionResult,
  experienceSchema,
  type ExperienceInput,
  postSchema,
  type PostInput,
  profileSchema,
  type ProfileInput,
  projectSchema,
  type ProjectInput,
  settingsSchema,
  type SettingsInput,
  skillSchema,
  type SkillInput,
} from "@/lib/validation/admin";

/**
 * The admin write layer.
 *
 * EVERY action follows the same three steps:
 *   1. `requireAdminAction()` — refuse the write without an admin session.
 *   2. Zod parse — refuse invalid input, field by field.
 *   3. Mutate → invalidate the cache tags → report the result.
 *
 * The authorization check is repeated in every action on purpose: a Server
 * Action is a public HTTP endpoint that can be invoked directly, so the
 * layout's check alone would not protect the data.
 *
 * NOTE: a `"use server"` module may only export async functions, so the
 * schemas and result types live in `src/lib/validation/admin.ts`.
 */

/** Map a Zod issue to a field-level error. */
function collectErrors(error: { issues: { path: PropertyKey[]; message: string }[] }): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const field = String(issue.path[0] ?? "form");
    if (!errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/** Turn an empty string into `null` so the database stores "not set". */
function blankToNull(value: string | undefined | null): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/** Wrap a database call so a connectivity failure becomes a clean message. */
function toResult<T extends { id?: string }>(promise: Promise<T>): Promise<AdminActionResult> {
  return promise.then(
    (row) => ({ ok: true, id: row.id }),
    () => ({ ok: false, message: "The database is unavailable. Please try again." }),
  );
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

export async function saveProject(input: ProjectInput): Promise<AdminActionResult> {
  await requireAdminAction();

  const parsed = projectSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: collectErrors(parsed.error) };
  }

  const data = parsed.data;
  const payload = {
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    description: data.description ?? "",
    problem: blankToNull(data.problem),
    solution: blankToNull(data.solution),
    thumbnailUrl: blankToNull(data.thumbnailUrl),
    githubUrl: blankToNull(data.githubUrl),
    liveUrl: blankToNull(data.liveUrl),
    isPublished: data.isPublished ?? true,
    isFeatured: data.isFeatured ?? false,
    order: data.order ?? 0,
  };

  const result = await toResult(
    data.id
      ? prisma.project.update({ where: { id: data.id }, data: payload })
      : prisma.project.create({ data: payload }),
  );

  if (result.ok) {
    revalidateTag(PROJECTS_TAG, "max");
  }

  return result;
}

export async function deleteProject(id: string): Promise<AdminActionResult> {
  await requireAdminAction();

  const result = await toResult(prisma.project.delete({ where: { id } }));

  if (result.ok) {
    revalidateTag(PROJECTS_TAG, "max");
  }

  return result;
}

// ---------------------------------------------------------------------------
// Blog
// ---------------------------------------------------------------------------

export async function savePost(input: PostInput): Promise<AdminActionResult> {
  await requireAdminAction();

  const parsed = postSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: collectErrors(parsed.error) };
  }

  const data = parsed.data;

  const result = await toResult(
    data.id
      ? prisma.blogPost.update({
          where: { id: data.id },
          data: {
            slug: data.slug,
            title: data.title,
            excerpt: data.excerpt,
            content: data.content,
            status: data.status ?? "draft",
            isFeatured: data.isFeatured ?? false,
            readingTimeMinutes: data.readingTimeMinutes ?? 1,
            // Keep the original publish date when the post stays published;
            // only stamp it when the post is (re)published.
            ...(data.status === "published" ? { publishedAt: new Date() } : {}),
          },
        })
      : prisma.blogPost.create({
          data: {
            slug: data.slug,
            title: data.title,
            excerpt: data.excerpt,
            content: data.content,
            status: data.status ?? "draft",
            isFeatured: data.isFeatured ?? false,
            readingTimeMinutes: data.readingTimeMinutes ?? 1,
            publishedAt: data.status === "published" ? new Date() : null,
          },
        }),
  );

  if (result.ok) {
    revalidateTag(BLOG_TAG, "max");
  }

  return result;
}

export async function deletePost(id: string): Promise<AdminActionResult> {
  await requireAdminAction();

  const result = await toResult(prisma.blogPost.delete({ where: { id } }));

  if (result.ok) {
    revalidateTag(BLOG_TAG, "max");
  }

  return result;
}

export async function setPostPublished(id: string, isPublished: boolean): Promise<AdminActionResult> {
  await requireAdminAction();

  const result = await toResult(
    prisma.blogPost.update({
      where: { id },
      data: {
        status: isPublished ? "published" : "draft",
        publishedAt: isPublished ? new Date() : null,
      },
    }),
  );

  if (result.ok) {
    revalidateTag(BLOG_TAG, "max");
  }

  return result;
}

// ---------------------------------------------------------------------------
// Skills
// ---------------------------------------------------------------------------

export async function saveSkill(input: SkillInput): Promise<AdminActionResult> {
  await requireAdminAction();

  const parsed = skillSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: collectErrors(parsed.error) };
  }

  const data = parsed.data;
  const payload = {
    name: data.name,
    category: data.category ?? "other",
    level: data.level ?? 3,
    order: data.order ?? 0,
  };

  const result = await toResult(
    data.id
      ? prisma.skill.update({ where: { id: data.id }, data: payload })
      : prisma.skill.create({ data: payload }),
  );

  if (result.ok) {
    revalidateTag(PROFILE_TAG, "max");
  }

  return result;
}

export async function deleteSkill(id: string): Promise<AdminActionResult> {
  await requireAdminAction();

  const result = await toResult(prisma.skill.delete({ where: { id } }));

  if (result.ok) {
    revalidateTag(PROFILE_TAG, "max");
  }

  return result;
}

// ---------------------------------------------------------------------------
// Experience
// ---------------------------------------------------------------------------

/** Parse an optional ISO date string. */
function toDate(value: string | undefined): Date | null {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function saveExperience(input: ExperienceInput): Promise<AdminActionResult> {
  await requireAdminAction();

  const parsed = experienceSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: collectErrors(parsed.error) };
  }

  const data = parsed.data;
  const payload = {
    company: data.company,
    position: data.position,
    description: data.description ?? "",
    location: data.location || null,
    employmentType: data.employmentType || null,
    startDate: toDate(data.startDate),
    endDate: toDate(data.endDate),
    isCurrent: data.isCurrent ?? false,
    order: data.order ?? 0,
  };

  const result = await toResult(
    data.id
      ? prisma.experience.update({ where: { id: data.id }, data: payload })
      : prisma.experience.create({ data: { ...payload, profileId: "default" } }),
  );

  if (result.ok) {
    revalidateTag(PROFILE_TAG, "max");
  }

  return result;
}

export async function deleteExperience(id: string): Promise<AdminActionResult> {
  await requireAdminAction();

  const result = await toResult(prisma.experience.delete({ where: { id } }));

  if (result.ok) {
    revalidateTag(PROFILE_TAG, "max");
  }

  return result;
}

// ---------------------------------------------------------------------------
// Profile
// ---------------------------------------------------------------------------

export async function saveProfile(input: ProfileInput): Promise<AdminActionResult> {
  await requireAdminAction();

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: collectErrors(parsed.error) };
  }

  const data = parsed.data;
  const payload = {
    fullName: data.fullName,
    title: data.title,
    avatarUrl: blankToNull(data.avatarUrl),
    shortBio: data.shortBio ?? "",
    bio: data.bio ?? "",
    email: blankToNull(data.email),
    phone: blankToNull(data.phone),
    location: blankToNull(data.location),
    availableForWork: data.availableForWork ?? true,
    yearsOfExperience: data.yearsOfExperience ?? 0,
    githubUrl: blankToNull(data.githubUrl),
    linkedinUrl: blankToNull(data.linkedinUrl),
    websiteUrl: blankToNull(data.websiteUrl),
  };

  const result = await toResult(
    prisma.profile.upsert({
      where: { id: "default" },
      update: payload,
      create: { id: "default", ...payload },
    }),
  );

  if (result.ok) {
    revalidateTag(PROFILE_TAG, "max");
  }

  return result;
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------

export async function saveSettings(input: SettingsInput): Promise<AdminActionResult> {
  await requireAdminAction();

  const parsed = settingsSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, errors: collectErrors(parsed.error) };
  }

  const data = parsed.data;
  const payload = {
    siteName: data.siteName,
    siteUrl: data.siteUrl,
    siteDescription: data.siteDescription ?? "",
    email: blankToNull(data.email),
    githubUrl: blankToNull(data.githubUrl),
    linkedinUrl: blankToNull(data.linkedinUrl),
    allowContactForm: data.allowContactForm ?? true,
    showCookieBanner: data.showCookieBanner ?? false,
    accentColor: data.accentColor ?? "#6366f1",
  };

  const result = await toResult(
    prisma.siteSettings.upsert({
      where: { id: "default" },
      update: payload,
      create: { id: "default", ...payload },
    }),
  );

  if (result.ok) {
    revalidateTag(SITE_SETTINGS_TAG, "max");

    // The public pages are statically prerendered, so the accent colour
    // baked into their HTML has to be regenerated. Without this the site
    // would keep the old palette until the next full build.
    revalidatePath("/[lang]", "layout");
  }

  return result;
}

// ---------------------------------------------------------------------------
// Messages
// ---------------------------------------------------------------------------

export async function setMessageRead(id: string, isRead: boolean): Promise<AdminActionResult> {
  await requireAdminAction();

  const result = await toResult(
    prisma.contactMessage.update({ where: { id }, data: { isRead } }),
  );

  return result;
}

export async function setMessageSpam(id: string, isSpam: boolean): Promise<AdminActionResult> {
  await requireAdminAction();

  const result = await toResult(
    prisma.contactMessage.update({ where: { id }, data: { isSpam } }),
  );

  return result;
}

export async function deleteMessage(id: string): Promise<AdminActionResult> {
  await requireAdminAction();

  return toResult(prisma.contactMessage.delete({ where: { id } }));
}
