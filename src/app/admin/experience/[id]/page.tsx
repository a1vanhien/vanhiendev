import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ExperienceEditor } from "@/components/admin/experience-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { prisma } from "@/lib/db";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The "edit experience" page. */
export default async function EditExperiencePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [experience, dict] = await Promise.all([
    prisma.experience.findUnique({ where: { id } }),
    getAdminDictionary(),
  ]);

  if (!experience) {
    notFound();
  }

  return (
    <>
      <Link
        href="/admin/experience"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {dict.common.backToExperience}
      </Link>

      <AdminPageHeader title={experience.position} description={experience.company} />

      <ExperienceEditor
        experience={{
          id: experience.id,
          company: experience.company,
          position: experience.position,
          description: experience.description,
          location: experience.location,
          employmentType: experience.employmentType,
          startDate: experience.startDate,
          endDate: experience.endDate,
          isCurrent: experience.isCurrent,
          order: experience.order,
        }}
      />
    </>
  );
}
