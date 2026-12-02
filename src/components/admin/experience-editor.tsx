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
import { deleteExperience, saveExperience } from "@/lib/actions/admin";

/**
 * The work-experience editor.
 */
export function ExperienceEditor({
  experience,
}: {
  experience?: {
    id: string;
    company: string;
    position: string;
    description: string;
    location: string | null;
    employmentType: string | null;
    startDate: Date | null;
    endDate: Date | null;
    isCurrent: boolean;
    order: number;
  };
}) {
  const dict = useAdminDictionary();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const toInputDate = (value: Date | null): string =>
    value ? new Date(value).toISOString().slice(0, 10) : "";

  const initial = {
    company: experience?.company ?? "",
    position: experience?.position ?? "",
    description: experience?.description ?? "",
    location: experience?.location ?? "",
    employmentType: experience?.employmentType ?? "",
    startDate: toInputDate(experience?.startDate ?? null),
    endDate: toInputDate(experience?.endDate ?? null),
    order: String(experience?.order ?? 0),
    isCurrent: experience?.isCurrent ?? false,
  };

  function handleDelete() {
    if (!experience) return;
    const message = dict.experience.deleteConfirm
      .replace("{position}", experience.position)
      .replace("{company}", experience.company);
    if (!window.confirm(message)) return;

    startTransition(async () => {
      const result = await deleteExperience(experience.id);
      if (result.ok) router.refresh();
    });
  }

  return (
    <AdminForm
      action={async (values) =>
        saveExperience({
          id: experience?.id,
          company: values.company ?? "",
          position: values.position ?? "",
          description: values.description ?? "",
          location: values.location ?? "",
          employmentType: values.employmentType ?? "",
          startDate: values.startDate ?? "",
          endDate: values.endDate ?? "",
          isCurrent: values.isCurrent === "true",
          order: Number(values.order ?? 0),
        })
      }
      submitLabel={experience ? dict.experience.submitSave : dict.experience.submitCreate}
      successRedirect={experience ? undefined : "/admin/experience"}
    >
      {({ errors }) => (
        <>
          <AdminFieldset title={dict.experience.fieldset}>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={dict.experience.company} name="company" error={errors.company}>
                {(props) => <AdminInput {...props} defaultValue={initial.company} required />}
              </AdminField>

              <AdminField label={dict.experience.position} name="position" error={errors.position}>
                {(props) => <AdminInput {...props} defaultValue={initial.position} required />}
              </AdminField>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <AdminField label={dict.experience.location} name="location">
                {(props) => <AdminInput {...props} defaultValue={initial.location} />}
              </AdminField>

              <AdminField
                label={dict.experience.employmentType}
                name="employmentType"
                hint={dict.experience.employmentTypeHint}
              >
                {(props) => <AdminInput {...props} defaultValue={initial.employmentType} />}
              </AdminField>

              <AdminField label={dict.experience.order} name="order">
                {(props) => (
                  <AdminInput {...props} type="number" min={0} defaultValue={initial.order} />
                )}
              </AdminField>
            </div>

            <AdminField label={dict.experience.descriptionField} name="description">
              {(props) => (
                <AdminTextarea {...props} rows={6} defaultValue={initial.description} />
              )}
            </AdminField>
          </AdminFieldset>

          <AdminFieldset title={dict.experience.dates}>
            <div className="grid gap-4 sm:grid-cols-2">
              <AdminField label={dict.experience.startDate} name="startDate">
                {(props) => (
                  <AdminInput {...props} type="date" defaultValue={initial.startDate} />
                )}
              </AdminField>

              <AdminField label={dict.experience.endDate} name="endDate">
                {(props) => <AdminInput {...props} type="date" defaultValue={initial.endDate} />}
              </AdminField>
            </div>

            <AdminCheckbox
              label={dict.experience.isCurrent}
              name="isCurrent"
              defaultChecked={initial.isCurrent}
              hint={dict.experience.isCurrentHint}
            />
          </AdminFieldset>

          {experience ? (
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
                {dict.common.delete}
              </button>
            </div>
          ) : null}
        </>
      )}
    </AdminForm>
  );
}
