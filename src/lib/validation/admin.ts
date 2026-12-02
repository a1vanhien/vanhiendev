import { z } from "zod";

/**
 * Validation schemas for the admin write layer.
 *
 * They live outside the `"use server"` modules because a server-action file
 * may only export async functions — exporting a schema object would break the
 * build with `invalid-use-server-value`.
 */

/**
 * Strip one layer of matching surrounding quotes and surrounding whitespace.
 *
 * People frequently paste a URL straight from a browser bar or a document,
 * where it is wrapped in quotation marks (`"https://example.com"`). Those
 * stray quotes are not part of the value, so they are removed before the
 * value is validated — otherwise the field is rejected with a confusing
 * "Must be a valid URL" error even though the URL itself is fine.
 */
function unquote(value: string): string {
  const trimmed = value.trim();
  const match = /^(["'])(.*)\1$/s.exec(trimmed);

  return (match?.[2] ?? trimmed).trim();
}

/**
 * An optional URL.
 *
 * The admin forms submit an empty string for a field the admin left blank, so
 * the empty string has to be treated as "not provided" — otherwise the schema
 * would reject a perfectly valid blank field.
 */
const optionalUrl = z.preprocess((value) => {
  if (typeof value !== "string") return value;

  const cleaned = unquote(value);

  return cleaned === "" ? undefined : cleaned;
}, z.string().trim().url("Must be a valid URL").max(500).optional());

/** An optional email address — an empty string means "not provided". */
const optionalEmail = z.preprocess((value) => {
  if (typeof value !== "string") return value;

  const cleaned = unquote(value);

  return cleaned === "" ? undefined : cleaned;
}, z.string().trim().email("Must be a valid email").max(200).optional());

/**
 * A **required** URL.
 *
 * Same quote-stripping as {@link optionalUrl}, but the value has to be
 * present.
 */
const requiredUrl = z.preprocess(
  (value) => (typeof value === "string" ? unquote(value) : value),
  z.string().trim().url("Must be a valid URL").max(500),
);

/**
 * An optional image path.
 *
 * Unlike {@link optionalUrl} this also accepts a **relative** path such as
 * `/uploads/abc.png` — that is what the upload endpoint returns, and it is
 * served by Next.js as a static asset.
 */
const optionalImagePath = z.preprocess(
  (value) => {
    if (typeof value !== "string") return value;

    const cleaned = unquote(value);

    return cleaned === "" ? undefined : cleaned;
  },
  z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => value.startsWith("/uploads/") || /^https?:\/\//i.test(value),
      "Must be an uploaded image or an absolute URL",
    )
    .optional(),
);

export const projectSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z
    .string()
    .trim()
    .min(1, "A slug is required")
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by dashes"),
  title: z.string().trim().min(1, "A title is required").max(200),
  summary: z.string().trim().min(1, "A summary is required").max(500),
  description: z.string().trim().max(20_000).default(""),
  problem: z.string().trim().max(20_000).optional(),
  solution: z.string().trim().max(20_000).optional(),
  thumbnailUrl: optionalUrl,
  githubUrl: optionalUrl,
  liveUrl: optionalUrl,
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  order: z.number().int().min(0).max(9999).default(0),
});

export type ProjectInput = z.input<typeof projectSchema>;

export const postSchema = z.object({
  id: z.string().min(1).optional(),
  slug: z
    .string()
    .trim()
    .min(1, "A slug is required")
    .max(160)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase words separated by dashes"),
  title: z.string().trim().min(1, "A title is required").max(300),
  excerpt: z.string().trim().min(1, "An excerpt is required").max(500),
  content: z.string().trim().min(1, "The content is required").max(200_000),
  status: z.enum(["draft", "published"]).default("draft"),
  isFeatured: z.boolean().default(false),
  readingTimeMinutes: z.number().int().min(1).max(999).default(1),
});

export type PostInput = z.input<typeof postSchema>;

export const skillSchema = z.object({
  id: z.string().min(1).optional(),
  name: z.string().trim().min(1, "A name is required").max(80),
  category: z
    .enum(["language", "framework", "runtime", "database", "devops", "tool", "other"])
    .default("other"),
  level: z.number().int().min(1).max(5).default(3),
  order: z.number().int().min(0).max(9999).default(0),
});

export type SkillInput = z.input<typeof skillSchema>;

export const experienceSchema = z.object({
  id: z.string().min(1).optional(),
  company: z.string().trim().min(1, "A company is required").max(200),
  position: z.string().trim().min(1, "A position is required").max(200),
  description: z.string().trim().max(20_000).default(""),
  location: z.string().trim().max(200).optional(),
  employmentType: z.string().trim().max(80).optional(),
  startDate: z.string().trim().max(40).optional(),
  endDate: z.string().trim().max(40).optional(),
  isCurrent: z.boolean().default(false),
  order: z.number().int().min(0).max(9999).default(0),
});

export type ExperienceInput = z.input<typeof experienceSchema>;

export const profileSchema = z.object({
  fullName: z.string().trim().min(1, "A name is required").max(160),
  title: z.string().trim().min(1, "A title is required").max(160),
  avatarUrl: optionalImagePath,
  shortBio: z.string().trim().max(2000, "The short bio is too long").default(""),
  bio: z.string().trim().max(20_000).default(""),
  email: optionalEmail,
  phone: z.string().trim().max(60).optional(),
  location: z.string().trim().max(160).optional(),
  availableForWork: z.boolean().default(true),
  yearsOfExperience: z.number().int().min(0).max(80).default(0),
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  websiteUrl: optionalUrl,
});

export type ProfileInput = z.input<typeof profileSchema>;

export const settingsSchema = z.object({
  siteName: z.string().trim().min(1, "A site name is required").max(160),
  siteUrl: requiredUrl,
  siteDescription: z.string().trim().max(500).default(""),
  email: optionalEmail,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  allowContactForm: z.boolean().default(true),
  showCookieBanner: z.boolean().default(false),
  accentColor: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Must be a hex colour such as #6366f1")
    .default("#6366f1"),
});

export type SettingsInput = z.input<typeof settingsSchema>;

/**
 * The password-change schema.
 *
 * `refine` compares the two new-password fields; the current password is
 * only checked against the stored hash by better-auth itself.
 */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "The current password is required").max(128),
    newPassword: z
      .string()
      .min(8, "The new password must be at least 8 characters")
      .max(128, "The new password is too long"),
    confirmPassword: z.string().min(1, "Please confirm the new password").max(128),
    revokeOtherSessions: z.boolean().default(true),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "The new passwords do not match",
    path: ["confirmPassword"],
  })
  .refine((value) => value.newPassword !== value.currentPassword, {
    message: "The new password must differ from the current one",
    path: ["newPassword"],
  });

export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

/** The shared result shape of every admin mutation. */
export interface AdminActionResult {
  ok: boolean;
  /** Field-level errors, keyed by field name. */
  errors?: Record<string, string>;
  /** A generic, non-technical error message. */
  message?: string;
  /** The id of the affected row — lets the client refresh the list. */
  id?: string;
}
