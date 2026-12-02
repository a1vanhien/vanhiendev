import Image, { type ImageProps } from "next/image";

/**
 * An image that works for BOTH bundled assets and runtime uploads.
 *
 * WHY THE WRAPPER EXISTS
 * ----------------------
 * `next/image` routes local images through the Image Optimization API
 * (`/_next/image?url=…`). The optimizer fetches the source **from the app
 * itself** — it does not go through nginx.
 *
 * That breaks runtime uploads: Next.js snapshots the contents of `public/`
 * when the server boots, so a file written to `public/uploads/` *after* the
 * boot is not in the snapshot and the optimizer's internal request 404s —
 * even though nginx serves the very same file perfectly.
 *
 * The wrapper therefore bypasses the optimizer for anything under
 * `/uploads/` (served directly by nginx from disk) and keeps the optimizer
 * for everything else (bundled artwork, remote images), where it still
 * gives us AVIF/WebP conversion and responsive `srcSet`s.
 */

/** True when the source points at a runtime upload rather than a bundled asset. */
export function isRuntimeUpload(src: string | { src?: string } | undefined): boolean {
  const value = typeof src === "string" ? src : (src?.src ?? "");
  return value.startsWith("/uploads/");
}

export function UploadAwareImage(props: ImageProps) {
  const { src, ...rest } = props;

  if (isRuntimeUpload(src as string)) {
    // `alt` is always supplied by the caller — the a11y rule cannot see it
    // through the spread, so it is restated here.
    return <Image {...(rest as ImageProps)} src={src as string} alt={rest.alt ?? ""} unoptimized />;
  }

  return <Image {...props} alt={props.alt ?? ""} />;
}
