import { z } from "zod";

/**
 * Validation schemas for the admin write layer.
 *
 * They live outside the `"use server"` modules because a server-action file
 * may only export async functions — exporting a schema object would break the
 * build with `invalid-use-server-value`.
 */

/**
 * An optional URL.
 *
 * The admin forms submit an empty string for a field the admin left blank, so
 * the empty string has to be treated as "not provided" — otherwise the schema
 * would reject a perfectly valid blank field.
 */
const optionalUrl = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().url("Must be a valid URL").max(500).optional(),
);

/** An optional email address — an empty string means "not provided". */
const optionalEmail = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().email("Must be a valid email").max(200).optional(),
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
  category: z.enum(["language", "framework", "runtime", "database", "devops", "tool", "other"]).default("other"),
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
  shortBio: z.string().trim().max(500).default(""),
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
  siteUrl: z.string().trim().url("Must be a valid URL").max(500),
  siteDescription: z.string().trim().max(500).default(""),
  email: optionalEmail,
  githubUrl: optionalUrl,
  linkedinUrl: optionalUrl,
  allowContactForm: z.boolean().default(true),
  showCookieBanner: z.boolean().default(false),
});

export type SettingsInput = z.input<typeof settingsSchema>;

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
