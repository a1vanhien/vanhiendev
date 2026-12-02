"use client";

import { useRef, useState, useTransition } from "react";
import Image from "next/image";
import { ImageUp, Loader2, Trash2, User } from "lucide-react";
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
import { cn } from "@/lib/utils/cn";

/**
 * The avatar uploader.
 *
 * The file is posted to `/api/admin/upload`, which stores it in the upload
 * directory and returns the public URL. The URL is written into a hidden
 * input, so the surrounding admin form saves it together with the rest of the
 * profile — the same flow as every other field.
 */
export function AvatarUploader({
  name = "avatarUrl",
  initialUrl,
  maxSizeMb,
}: {
  /** The name of the hidden input that carries the URL. */
  name?: string;
  /** The currently stored image URL, if any. */
  initialUrl?: string;
  /** The maximum upload size, in megabytes — shown in the hint. */
  maxSizeMb: number;
}) {
  const dict = useAdminDictionary();
  const inputRef = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState(initialUrl ?? "");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleFile(file: File) {
    setError(null);

    const body = new FormData();
    body.append("file", file);

    startTransition(async () => {
      try {
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body,
        });

        const payload = (await response.json()) as { url?: string; error?: string };

        if (!response.ok || !payload.url) {
          setError(payload.error ?? dict.common.errorGeneric);
          return;
        }

        setUrl(payload.url);
      } catch {
        setError(dict.common.errorGeneric);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-medium text-fg">{dict.profile.avatar}</span>

      <div className="flex flex-wrap items-center gap-4">
        {/* Preview */}
        <div
          className={cn(
            "relative flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full",
            "border border-border bg-surface-raised",
          )}
        >
          {url ? (
            <Image
              src={url}
              alt=""
              width={96}
              height={96}
              unoptimized
              className="size-full object-cover"
            />
          ) : (
            <User className="size-8 text-fg-subtle" aria-hidden="true" />
          )}

          {isPending ? (
            <span className="absolute inset-0 flex items-center justify-center bg-bg/70">
              <Loader2 className="size-5 animate-spin text-accent" aria-hidden="true" />
            </span>
          ) : null}
        </div>

        <div className="flex min-w-0 flex-col gap-2">
          <input type="hidden" name={name} value={url} />

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) handleFile(file);
              // Allow re-selecting the same file.
              event.target.value = "";
            }}
          />

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isPending}
              className="inline-flex h-9 items-center gap-2 rounded-pill border border-border bg-surface px-3 text-sm text-fg transition-colors hover:border-accent/50 hover:bg-surface-raised disabled:pointer-events-none disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
              ) : (
                <ImageUp className="size-3.5" aria-hidden="true" />
              )}
              {isPending
                ? dict.profile.avatarUploading
                : url
                  ? dict.profile.avatarReplace
                  : dict.profile.avatarUpload}
            </button>

            {url ? (
              <button
                type="button"
                onClick={() => setUrl("")}
                disabled={isPending}
                className="inline-flex h-9 items-center gap-2 rounded-pill border border-border px-3 text-sm text-fg-muted transition-colors hover:border-danger/50 hover:text-danger disabled:pointer-events-none disabled:opacity-50"
              >
                <Trash2 className="size-3.5" aria-hidden="true" />
                {dict.profile.avatarRemove}
              </button>
            ) : null}
          </div>

          <p className="text-xs text-fg-subtle">
            {dict.profile.avatarHint.replace("{max}", String(maxSizeMb))}
          </p>

          {error ? (
            <p role="alert" className="text-xs text-danger">
              {error}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}
