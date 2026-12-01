"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { AdminForm } from "@/components/admin/admin-form";
import { AdminField, AdminFieldset, AdminInput } from "@/components/admin/admin-fields";
import { deleteSkill, saveSkill } from "@/lib/actions/admin";

const CATEGORIES = [
  ["language", "Language"],
  ["framework", "Framework"],
  ["runtime", "Runtime"],
  ["database", "Database"],
  ["devops", "DevOps"],
  ["tool", "Tool"],
  ["other", "Other"],
] as const;

type SkillCategory = (typeof CATEGORIES)[number][0];

/** The skill editor. */
export function SkillEditor({
  skill,
}: {
  skill?: { id: string; name: string; category: string; level: number; order: number };
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const isCategory = (value: string): value is SkillCategory =>
    CATEGORIES.some(([category]) => category === value);

  const initial = {
    name: skill?.name ?? "",
    category: skill && isCategory(skill.category) ? skill.category : "other",
    level: String(skill?.level ?? 3),
    order: String(skill?.order ?? 0),
  };

  function handleDelete() {
    if (!skill) return;
    if (!window.confirm(`Delete “${skill.name}”?`)) return;

    startTransition(async () => {
      const result = await deleteSkill(skill.id);
      if (result.ok) router.refresh();
    });
  }

  return (
    <AdminForm
      action={async (values) => {
        const category = values.category ?? "other";
        return saveSkill({
          id: skill?.id,
          name: values.name ?? "",
          category: isCategory(category) ? category : "other",
          level: Number(values.level ?? 3),
          order: Number(values.order ?? 0),
        });
      }}
      submitLabel={skill ? "Save skill" : "Add skill"}
      successRedirect={skill ? undefined : "/admin/skills"}
    >
      {({ errors }) => (
        <>
          <AdminFieldset title="Skill">
            <AdminField label="Name" name="name" error={errors.name}>
              {(props) => <AdminInput {...props} defaultValue={initial.name} required />}
            </AdminField>

            <div className="grid gap-4 sm:grid-cols-3">
              <AdminField label="Category" name="category">
                {(props) => (
                  <select
                    {...props}
                    defaultValue={initial.category}
                    className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg focus-visible:border-accent focus-visible:outline-none"
                  >
                    {CATEGORIES.map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                )}
              </AdminField>

              <AdminField label="Level" name="level" hint="1 (beginner) to 5 (expert)">
                {(props) => (
                  <AdminInput {...props} type="number" min={1} max={5} defaultValue={initial.level} />
                )}
              </AdminField>

              <AdminField label="Order" name="order">
                {(props) => (
                  <AdminInput {...props} type="number" min={0} defaultValue={initial.order} />
                )}
              </AdminField>
            </div>
          </AdminFieldset>

          {skill ? (
            <div className="flex justify-end border-t border-border pt-4">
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
