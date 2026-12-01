import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { SkillEditor } from "@/components/admin/skill-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";

/** The "new skill" page. */
export default function NewSkillPage() {
  return (
    <>
      <Link
        href="/admin/skills"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to skills
      </Link>

      <AdminPageHeader title="Add skill" description="Add a technology to your skill list." />

      <SkillEditor />
    </>
  );
}
