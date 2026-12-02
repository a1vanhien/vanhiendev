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
import { useAdminDictionary } from "@/components/admin/admin-locale-provider";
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
  const dict = useAdminDictionary();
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
    if (!window.confirm(dict.blog.deleteConfirm.replace("{title}", post.title))) return;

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
      submitLabel={post ? dict.blog.submitSave : dict.blog.submitCreate}
      successRedirect={post ? undefined : "/admin/blog"}
    >
      {({ errors }) => (
        <>
          <AdminFieldset title={dict.blog.basics}>
            <AdminField label={dict.blog.postTitle} name="title" error={errors.title}>
              {(props) => <AdminInput {...props} defaultValue={initial.title} required />}
            </AdminField>

            <AdminField
              label={dict.blog.slug}
              name="slug"
              error={errors.slug}
              hint={dict.blog.slugHint}
            >
              {(props) => <AdminInput {...props} defaultValue={initial.slug} required />}
            </AdminField>

            <AdminField label={dict.blog.excerpt} name="excerpt" error={errors.excerpt}>
              {(props) => (
                <AdminTextarea {...props} rows={3} defaultValue={initial.excerpt} required />
              )}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title={dict.blog.content} hint={dict.blog.contentHint}>
            <AdminField label={dict.blog.contentField} name="content" error={errors.content}>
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

          <AdminFieldset title={dict.blog.publication}>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={dict.blog.status} name="status">
                {(props) => (
                  <select
                    {...props}
                    defaultValue={initial.status}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg focus-visible:border-accent focus-visible:outline-none"
                  >
                    <option value="draft">{dict.common.draft}</option>
                    <option value="published">{dict.common.published}</option>
                  </select>
                )}
              </AdminField>

              <AdminField label={dict.blog.readingTime} name="readingTimeMinutes">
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

            <AdminCheckbox
              label={dict.blog.isFeatured}
              name="isFeatured"
              defaultChecked={initial.isFeatured}
            />
          </AdminFieldset>

          {post ? (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs text-fg-subtle">{dict.blog.deleteWarning}</p>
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
                {dict.common.delete}
              </button>
            </div>
          ) : null}
        </>
      )}
    </AdminForm>
  );
}
