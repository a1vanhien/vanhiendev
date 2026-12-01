"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/admin/admin-form";
import {
  AdminCheckbox,
  AdminField,
  AdminFieldset,
  AdminInput,
  AdminTextarea,
} from "@/components/admin/admin-fields";
import { deletePost, savePost } from "@/lib/actions/admin";

/**
 * The blog post editor.
 *
 * The status select controls whether the post is published; the `isFeatured`
 * checkbox controls its appearance on the home page.
 */
export function PostEditor({
  post,
}: {
  post?: {
    id: string;
    slug: string;
    title: string;
    excerpt: string;
    content: string;
    status: string;
    isFeatured: boolean;
    readingTimeMinutes: number;
  };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const initial = {
    slug: post?.slug ?? "",
    title: post?.title ?? "",
    excerpt: post?.excerpt ?? "",
    content: post?.content ?? "",
    status: post?.status === "published" ? "published" : "draft",
    readingTimeMinutes: String(post?.readingTimeMinutes ?? 1),
    isFeatured: post?.isFeatured ?? false,
  };

  function handleDelete() {
    if (!post) return;
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) return;

    startTransition(async () => {
      const result = await deletePost(post.id);
      if (result.ok) router.push("/admin/blog");
      router.refresh();
    });
  }

  return (
    <AdminForm
      action={async (values) =>
        savePost({
          id: post?.id,
          slug: values.slug ?? "",
          title: values.title ?? "",
          excerpt: values.excerpt ?? "",
          content: values.content ?? "",
          status: values.status === "published" ? "published" : "draft",
          isFeatured: values.isFeatured === "true",
          readingTimeMinutes: Number(values.readingTimeMinutes ?? 1),
        })
      }
      submitLabel={post ? "Save post" : "Create post"}
      successRedirect={post ? undefined : "/admin/blog"}
    >
      {({ errors }) => (
        <>
          <AdminFieldset title="Basics">
            <AdminField label="Title" name="title" error={errors.title}>
              {(props) => <AdminInput {...props} defaultValue={initial.title} required />}
            </AdminField>

            <AdminField
              label="Slug"
              name="slug"
              error={errors.slug}
              hint="lowercase-words-separated-by-dashes"
            >
              {(props) => <AdminInput {...props} defaultValue={initial.slug} required />}
            </AdminField>

            <AdminField label="Excerpt" name="excerpt" error={errors.excerpt}>
              {(props) => (
                <AdminTextarea {...props} rows={3} defaultValue={initial.excerpt} required />
              )}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Content" hint="Markdown is rendered and sanitised on the server.">
            <AdminField label="Content" name="content" error={errors.content}>
              {(props) => (
                <AdminTextarea
                  {...props}
                  rows={20}
                  defaultValue={initial.content}
                  className="font-mono text-xs"
                  required
                />
              )}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Publication">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Status" name="status">
                {(props) => (
                  <select
                    {...props}
                    defaultValue={initial.status}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg focus-visible:border-accent focus-visible:outline-none"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                )}
              </AdminField>

              <AdminField label="Reading time (minutes)" name="readingTimeMinutes">
                {(props) => (
                  <AdminInput
                    {...props}
                    type="number"
                    min={1}
                    defaultValue={initial.readingTimeMinutes}
                  />
                )}
              </AdminField>
            </div>

            <AdminCheckbox label="Featured" name="isFeatured" defaultChecked={initial.isFeatured} />
          </AdminFieldset>

          {post ? (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs text-fg-subtle">Deleting a post cannot be undone.</p>
              <button
                type="button"
                onClick={handleDelete}
                disabled={isPending}
                className="inline-flex h-9 items-center gap-2 rounded-pill border border-danger/40 px-3 text-sm text-danger transition-colors hover:bg-danger/10 disabled:opacity-50"
              >
                {isPending ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <Trash2 className="size-3.5" aria-hidden="true" />
                )}
                Delete
              </button>
            </div>
          ) : null}
        </>
      )}
    </AdminForm>
  );
}
