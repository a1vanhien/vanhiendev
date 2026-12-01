import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ExperienceEditor } from "@/components/admin/experience-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";

/** The "new experience" page. */
export default function NewExperiencePage() {
  return (
    <>
      <Link
        href="/admin/experience"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to experience
      </Link>

      <AdminPageHeader title="Add role" description="Add a role to your work history." />

      <ExperienceEditor />
    </>
  );
}
