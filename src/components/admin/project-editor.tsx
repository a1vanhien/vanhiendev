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
import { deleteProject, saveProject } from "@/lib/actions/admin";

/**
 * The project editor.
 *
 * One component handles both "create" and "edit" — the difference is only
 * whether an `id` is present.
 */
export function ProjectEditor({
  project,
}: {
  project?: {
    id: string;
    slug: string;
    title: string;
    summary: string;
    description: string;
    problem: string | null;
    solution: string | null;
    thumbnailUrl: string | null;
    githubUrl: string | null;
    liveUrl: string | null;
    isPublished: boolean;
    isFeatured: boolean;
    order: number;
  };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const initial = {
    slug: project?.slug ?? "",
    title: project?.title ?? "",
    summary: project?.summary ?? "",
    description: project?.description ?? "",
    problem: project?.problem ?? "",
    solution: project?.solution ?? "",
    thumbnailUrl: project?.thumbnailUrl ?? "",
    githubUrl: project?.githubUrl ?? "",
    liveUrl: project?.liveUrl ?? "",
    order: String(project?.order ?? 0),
    isPublished: project?.isPublished ?? true,
    isFeatured: project?.isFeatured ?? false,
  };

  function handleDelete() {
    if (!project) return;
    if (!window.confirm(`Delete “${project.title}”? This cannot be undone.`)) return;

    startTransition(async () => {
      const result = await deleteProject(project.id);
      if (result.ok) router.refresh();
    });
  }

  return (
    <AdminForm
      action={async (values) =>
        saveProject({
          id: project?.id,
          slug: values.slug ?? "",
          title: values.title ?? "",
          summary: values.summary ?? "",
          description: values.description ?? "",
          problem: values.problem ?? "",
          solution: values.solution ?? "",
          thumbnailUrl: values.thumbnailUrl ?? "",
          githubUrl: values.githubUrl ?? "",
          liveUrl: values.liveUrl ?? "",
          isPublished: values.isPublished === "true",
          isFeatured: values.isFeatured === "true",
          order: Number(values.order ?? 0),
        })
      }
      submitLabel={project ? "Save project" : "Create project"}
      successRedirect={project ? undefined : "/admin/projects"}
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

            <AdminField label="Summary" name="summary" error={errors.summary}>
              {(props) => (
                <AdminTextarea {...props} rows={3} defaultValue={initial.summary} required />
              )}
            </AdminField>

            <AdminField label="Description" name="description" hint="Markdown is supported.">
              {(props) => (
                <AdminTextarea {...props} rows={10} defaultValue={initial.description} />
              )}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Detail sections">
            <AdminField label="The problem" name="problem">
              {(props) => <AdminTextarea {...props} rows={4} defaultValue={initial.problem} />}
            </AdminField>

            <AdminField label="The solution" name="solution">
              {(props) => <AdminTextarea {...props} rows={4} defaultValue={initial.solution} />}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Links">
            <AdminField label="Thumbnail URL" name="thumbnailUrl" error={errors.thumbnailUrl}>
              {(props) => <AdminInput {...props} defaultValue={initial.thumbnailUrl} />}
            </AdminField>

            <AdminField label="GitHub URL" name="githubUrl" error={errors.githubUrl}>
              {(props) => <AdminInput {...props} defaultValue={initial.githubUrl} />}
            </AdminField>

            <AdminField label="Live URL" name="liveUrl" error={errors.liveUrl}>
              {(props) => <AdminInput {...props} defaultValue={initial.liveUrl} />}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title="Visibility">
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label="Order" name="order" hint="Lower numbers come first.">
                {(props) => (
                  <AdminInput {...props} type="number" min={0} defaultValue={initial.order} />
                )}
              </AdminField>

              <div className="flex flex-col justify-end gap-3">
                <AdminCheckbox
                  label="Published"
                  name="isPublished"
                  defaultChecked={initial.isPublished}
                />
                <AdminCheckbox
                  label="Featured"
                  name="isFeatured"
                  defaultChecked={initial.isFeatured}
                />
              </div>
            </div>
          </AdminFieldset>

          {project ? (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs text-fg-subtle">
                Deleting a project also removes its images and skill links.
              </p>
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
