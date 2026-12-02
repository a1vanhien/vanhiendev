import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExperienceEditor } from "@/components/admin/experience-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The "new experience" page. */
export default async function NewExperiencePage() {
  const dict = await getAdminDictionary();

  return (
    <>
      <Link
        href="/admin/experience"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {dict.common.backToExperience}
      </Link>

      <AdminPageHeader title={dict.experience.add} description={dict.experience.description} />

      <ExperienceEditor />
    </>
  );
}
