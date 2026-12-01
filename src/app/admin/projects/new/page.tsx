import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProjectEditor } from "@/components/admin/project-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";

/** The "new project" page. */
export default function NewProjectPage() {
  return (
    <>
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to projects
      </Link>

      <AdminPageHeader title="New project" description="Add a project to your portfolio." />

      <ProjectEditor />
    </>
  );
}
