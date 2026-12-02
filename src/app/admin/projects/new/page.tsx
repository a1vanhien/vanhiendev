import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectEditor } from "@/components/admin/project-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The "new project" page. */
export default async function NewProjectPage() {
  const dict = await getAdminDictionary();

  return (
    <>
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {dict.common.backToProjects}
      </Link>

      <AdminPageHeader title={dict.projects.new} description={dict.projects.description} />

      <ProjectEditor />
    </>
  );
}
