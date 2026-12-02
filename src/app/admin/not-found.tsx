"use client";

import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { useOptionalAdminDictionary } from "@/components/admin/admin-locale-provider";

/** The admin 404 page. */
export default function AdminNotFound() {
  const dict = useOptionalAdminDictionary();

  const title = dict?.notFound.title ?? "Not found";
  const description = dict?.notFound.description ?? "This page does not exist in the admin area.";
  const back = dict?.notFound.back ?? "Back to the dashboard";

  return (
    <div className="flex flex-col items-center justify-center gap-4 py-20 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-card border border-border bg-surface">
        <FileQuestion className="size-6 text-fg-muted" aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight">{title}</h1>
        <p className="max-w-md text-sm text-fg-muted">{description}</p>
      </div>
      <Link href="/admin" className="text-sm text-accent hover:underline">
        {back}
      </Link>
    </div>
  );
}
