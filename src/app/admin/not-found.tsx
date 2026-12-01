import Link from "next/link";
import { FileQuestion } from "lucide-react";

/** The admin 404 page. */
export default function AdminNotFound() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-card border border-border bg-surface">
        <FileQuestion className="size-6 text-fg-muted" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight">Not found</h1>
        <p className="max-w-md text-sm text-fg-muted">
          This page does not exist in the admin area.
        </p>
      </div>
      <Link
        href="/admin"
        className="text-sm text-accent hover:underline"
      >
        Back to the dashboard
      </Link>
    </div>
  );
}
