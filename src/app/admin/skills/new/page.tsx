import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SkillEditor } from "@/components/admin/skill-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The "new skill" page. */
export default async function NewSkillPage() {
  const dict = await getAdminDictionary();

  return (
    <>
      <Link
        href="/admin/skills"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {dict.common.backToSkills}
      </Link>

      <AdminPageHeader title={dict.skills.add} description={dict.skills.description} />

      <SkillEditor />
    </>
  );
}
