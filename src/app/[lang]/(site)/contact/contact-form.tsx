"use client";

import { useActionState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContactMessage } from "./actions";
import type { ContactInput } from "@/lib/validation/contact";

export interface ContactFormProps {
  labels: {
    formTitle: string;
    nameLabel: string;
    emailLabel: string;
    subjectLabel: string;
    messageLabel: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    subjectPlaceholder: string;
    messagePlaceholder: string;
    optional: string;
    submit: string;
    sending: string;
    successTitle: string;
    successDescription: string;
    errorTitle: string;
    errorDescription: string;
    nameRequired: string;
    emailRequired: string;
    messageRequired: string;
    messageTooShort: string;
  };
}

interface FormState {
  status: "idle" | "success" | "error";
  errors: Partial<Record<keyof ContactInput, string>>;
  message?: string;
}

const initialState: FormState = { status: "idle", errors: {} };

/**
 * Map a Zod issue to the translated message for the field.
 *
 * The server action cannot read the locale, so it returns the raw issue; the
 * client maps it to the visitor's language.
 */
function translateError(
  field: keyof ContactInput,
  issue: string,
  labels: ContactFormProps["labels"],
): string {
  switch (field) {
    case "name":
      return labels.nameRequired;
    case "email":
      return labels.emailRequired;
    case "message":
      // The server rejects messages shorter than 10 characters.
      return issue.includes("too_small") || issue.includes("at least")
        ? labels.messageTooShort
        : labels.messageRequired;
    default:
      return labels.messageRequired;
  }
}

export function ContactForm({ labels }: ContactFormProps) {
  const [state, formAction, isPending] = useActionState<FormState, FormData>(
    async (_previous, formData) => {
      const result = await submitContactMessage({
        name: String(formData.get("name") ?? ""),
        email: String(formData.get("email") ?? ""),
        subject: String(formData.get("subject") ?? "") || undefined,
        message: String(formData.get("message") ?? ""),
      });

      if (result.ok) {
        return { status: "success", errors: {} };
      }

      const errors: Partial<Record<keyof ContactInput, string>> = {};
      for (const [field, issue] of Object.entries(result.errors ?? {})) {
        if (issue && field in result.errors!) {
          errors[field as keyof ContactInput] = translateError(
            field as keyof ContactInput,
            issue,
            labels,
          );
        }
      }

      return {
        status: "error",
        errors,
        message: result.message,
      };
    },
    initialState,
  );

  if (state.status === "success") {
    return (
      <div
        role="status"
        className="flex flex-col items-center gap-3 rounded-card border border-accent/40 bg-accent/5 px-6 py-12 text-center"
      >
        <p className="font-medium text-fg">{labels.successTitle}</p>
        <p className="max-w-md text-sm text-fg-muted">{labels.successDescription}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-5" noValidate>
      <h2 className="text-xl font-bold tracking-tight">{labels.formTitle}</h2>

      {state.status === "error" && state.message ? (
        <p role="alert" className="rounded-lg border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger">
          {labels.errorDescription}
        </p>
      ) : null}

      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          name="name"
          label={labels.nameLabel}
          placeholder={labels.namePlaceholder}
          autoComplete="name"
          required
          error={state.errors.name}
        />
        <Input
          name="email"
          type="email"
          label={labels.emailLabel}
          placeholder={labels.emailPlaceholder}
          autoComplete="email"
          required
          error={state.errors.email}
        />
      </div>

      <Input
        name="subject"
        label={`${labels.subjectLabel} (${labels.optional})`}
        placeholder={labels.subjectPlaceholder}
        error={state.errors.subject}
      />

      <Textarea
        name="message"
        label={labels.messageLabel}
        placeholder={labels.messagePlaceholder}
        required
        rows={6}
        error={state.errors.message}
      />

      <div>
        <Button type="submit" size="lg" isLoading={isPending}>
          {isPending ? labels.sending : labels.submit}
          <Send className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </form>
  );
}
