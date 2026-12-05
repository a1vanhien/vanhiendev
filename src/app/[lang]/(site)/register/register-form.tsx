"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

/**
 * The registration form.
 *
 * The account is created with better-auth's `/sign-up/email` endpoint. The
 * session is stored in an HTTP-only cookie, and the desktop application reads
 * it during the sign-in hand-off.
 *
 * Google sign-in is offered as well, but only when the server has Google
 * OAuth credentials configured — the flag is passed in by the server
 * component.
 */

export interface RegisterFormProps {
  labels: {
    name: string;
    email: string;
    password: string;
    submit: string;
    submitting: string;
    google: string;
    googleSubmitting: string;
    orDivider: string;
    haveAccount: string;
    signIn: string;
    errorGeneric: string;
    errorEmailTaken: string;
    success: string;
  };
  googleEnabled: boolean;
  /** Where to send the visitor after a successful sign-up. */
  redirectTo: string;
}

export function RegisterForm({
  labels,
  googleEnabled,
  redirectTo,
}: RegisterFormProps) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, setGooglePending] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const { error: signUpError } = await authClient.signUp.email({
        name: name.trim() || (email.trim().split("@")[0] ?? email.trim()),
        email: email.trim(),
        password,
      });

      if (signUpError) {
        // A duplicate address is the most common failure — the account may
        // already exist from an earlier Google sign-in.
        setError(
          /exist|already|duplicate|unique/i.test(signUpError.message ?? "")
            ? labels.errorEmailTaken
            : labels.errorGeneric,
        );
        return;
      }

      setDone(true);
      // A full navigation so the server re-reads the fresh session cookie.
      router.push(redirectTo);
      router.refresh();
    });
  }

  function handleGoogle() {
    setError(null);
    setGooglePending(true);

    void (async () => {
      const { error: signInError } = await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      });

      if (signInError) {
        setGooglePending(false);
        setError(labels.errorGeneric);
      }
    })();
  }

  if (done) {
    return (
      <p role="status" className="text-sm text-fg-muted">
        {labels.success}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}

      {googleEnabled ? (
        <>
          <Button type="button" variant="secondary" size="lg" onClick={handleGoogle} disabled={isGooglePending}>
            {isGooglePending ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <GoogleGlyph />
            )}
            {isGooglePending ? labels.googleSubmitting : labels.google}
          </Button>
          <div className="flex items-center gap-3 text-xs text-fg-subtle">
            <span className="h-px flex-1 bg-border" />
            {labels.orDivider}
            <span className="h-px flex-1 bg-border" />
          </div>
        </>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-5" noValidate>
        <Input
          name="name"
          label={labels.name}
          autoComplete="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <Input
          name="email"
          type="email"
          label={labels.email}
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Input
          name="password"
          type="password"
          label={labels.password}
          autoComplete="new-password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <Button type="submit" size="lg" isLoading={isPending}>
          {isPending ? labels.submitting : labels.submit}
          <UserPlus className="size-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}

/** The Google "G" mark, inlined (lucide-react v1 dropped brand glyphs). */
function GoogleGlyph() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.5 2.6 30.1 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.8 6.1C12.3 13.2 17.7 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.1 24.6c0-1.6-.1-2.8-.4-4.1H24v8.5h12.6c-.3 2.1-1.6 5.2-4.6 7.3l7.6 5.9c4.4-4.1 7.5-10.2 7.5-17.6z"
      />
      <path
        fill="#FBBC05"
        d="M10.4 28.7A14.6 14.6 0 0 1 9.7 24c0-1.6.3-3.2.7-4.7l-7.8-6.1A23.9 23.9 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2 1.4-4.8 2.4-8.3 2.4-6.3 0-11.7-3.7-13.6-10.3l-7.8 6.1C6.5 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}
