"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, LogIn, LogOut, MonitorSmartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

/**
 * The account panel of a signed-in visitor.
 *
 * It shows the e-mail address of the session and offers two actions:
 *
 *  - **Sign out** — ends the website session and revokes every desktop token
 *    of the user, which signs the running desktop application out too.
 *  - **Sign out the desktop app** — revokes the desktop tokens only, the
 *    website session stays.
 */

export interface AccountPanelProps {
  email: string;
  name: string;
  labels: {
    signedInAs: string;
    signOut: string;
    signingOut: string;
    signOutDesktop: string;
    revoking: string;
    revokeDone: string;
    revokeFailed: string;
    errorGeneric: string;
  };
}

export function AccountPanel({ email, name, labels }: AccountPanelProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isRevoking, setRevoking] = useState(false);

  function handleSignOut() {
    setError(null);
    startTransition(async () => {
      const { error: signOutError } = await authClient.signOut();
      if (signOutError) {
        setError(labels.errorGeneric);
        return;
      }
      // Revoke the desktop tokens too, so the app is signed out as well.
      await fetch("/api/desktop/revoke", { method: "POST" }).catch(() => undefined);
      router.push("/");
      router.refresh();
    });
  }

  async function handleRevokeDesktop() {
    setError(null);
    setNotice(null);
    setRevoking(true);
    try {
      const response = await fetch("/api/desktop/revoke", { method: "POST" });
      if (!response.ok) {
        setError(labels.revokeFailed);
        return;
      }
      setNotice(labels.revokeDone);
    } catch {
      setError(labels.revokeFailed);
    } finally {
      setRevoking(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="rounded-card border border-border bg-surface p-6 shadow-card">
        <p className="text-sm text-fg-muted">{labels.signedInAs}</p>
        <p className="mt-1 text-lg font-semibold tracking-tight text-fg">{name}</p>
        <p className="text-sm text-fg-muted">{email}</p>
      </div>

      {error ? (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-danger/40 bg-danger/5 px-4 py-3 text-sm text-danger"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </p>
      ) : null}

      {notice ? (
        <p role="status" className="rounded-lg border border-accent/40 bg-accent/5 px-4 py-3 text-sm text-fg">
          {notice}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="secondary" onClick={handleRevokeDesktop} disabled={isRevoking}>
          {isRevoking ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <MonitorSmartphone className="size-4" aria-hidden="true" />
          )}
          {isRevoking ? labels.revoking : labels.signOutDesktop}
        </Button>

        <Button type="button" variant="danger" onClick={handleSignOut} disabled={isPending}>
          {isPending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4" aria-hidden="true" />
          )}
          {isPending ? labels.signingOut : labels.signOut}
        </Button>
      </div>
    </div>
  );
}

/**
 * The sign-in form for a visitor who already has an account.
 */
export interface SignInFormProps {
  labels: {
    email: string;
    password: string;
    submit: string;
    submitting: string;
    google: string;
    googleSubmitting: string;
    orDivider: string;
    noAccount: string;
    register: string;
    errorGeneric: string;
  };
  googleEnabled: boolean;
  redirectTo: string;
}

export function SignInForm({ labels, googleEnabled, redirectTo }: SignInFormProps) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [isGooglePending, setGooglePending] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    startTransition(async () => {
      const { error: signInError } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(labels.errorGeneric);
        return;
      }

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
              <LogIn className="size-4" aria-hidden="true" />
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
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />

        <Button type="submit" size="lg" isLoading={isPending}>
          {isPending ? labels.submitting : labels.submit}
          <LogIn className="size-4" aria-hidden="true" />
        </Button>
      </form>
    </div>
  );
}
