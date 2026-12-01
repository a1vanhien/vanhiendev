import { z } from "zod";

/**
 * The contact form schema.
 *
 * This lives outside the `"use server"` module because a server-action file
 * may only export async functions — exporting the schema object would break
 * the build with `invalid-use-server-value`.
 *
 * The validation messages are intentionally **not** translated here: the
 * server action cannot read the locale, so it returns the offending field
 * and the client renders the translated message.
 */
export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().max(200),
  subject: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10).max(5000),
});

export type ContactInput = z.infer<typeof contactSchema>;

export interface ContactResult {
  ok: boolean;
  /** Field-level errors, keyed by field name. */
  errors?: Partial<Record<keyof ContactInput, string>>;
  /** A generic, non-technical error message. */
  message?: string;
}
