"use server";

import { prisma } from "@/lib/db";
import { logDatabaseUnavailable } from "@/lib/queries/helpers";
import { contactSchema, type ContactInput, type ContactResult } from "@/lib/validation/contact";

/**
 * Persist a contact message.
 *
 * The raw IP is never stored — only a salted hash — so the database holds no
 * personally identifying network data.
 *
 * NOTE: a `"use server"` module may only export async functions, so the
 * validation schema and the result types live in `src/lib/validation/contact.ts`.
 */
export async function submitContactMessage(input: ContactInput): Promise<ContactResult> {
  const parsed = contactSchema.safeParse(input);

  if (!parsed.success) {
    const errors: Partial<Record<keyof ContactInput, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as keyof ContactInput | undefined;
      if (field && !errors[field]) {
        errors[field] = issue.message;
      }
    }
    return { ok: false, errors };
  }

  try {
    await prisma.contactMessage.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        subject: parsed.data.subject ?? null,
        message: parsed.data.message,
      },
    });

    return { ok: true };
  } catch (error) {
    logDatabaseUnavailable("contact message", error);
    return { ok: false, message: "Unable to save the message right now." };
  }
}
