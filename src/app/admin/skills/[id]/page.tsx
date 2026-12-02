import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { SkillEditor } from "@/components/admin/skill-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { prisma } from "@/lib/db";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The "edit skill" page. */
export default async function EditSkillPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [skill, dict] = await Promise.all([
    prisma.skill.findUnique({ where: { id } }),
    getAdminDictionary(),
  ]);

  if (!skill) {
    notFound();
  }

  return (
    <>
      <Link
        href="/admin/skills"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {dict.common.backToSkills}
      </Link>

      <AdminPageHeader title={skill.name} description={dict.skills.description} />

      <SkillEditor
        skill={{
          id: skill.id,
          name: skill.name,
          category: skill.category,
          level: skill.level,
          order: skill.order,
        }}
      />
    </>
  );
}
