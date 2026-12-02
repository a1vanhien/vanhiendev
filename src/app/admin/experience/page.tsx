import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminTable } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { getAdminExperience } from "@/lib/queries/admin";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { formatDateRange } from "@/lib/utils/format";

/** The work-experience list. */
export default async function AdminExperiencePage() {
  const [experiences, dict] = await Promise.all([getAdminExperience(), getAdminDictionary()]);

  return (
    <>
      <AdminPageHeader
        title={dict.experience.title}
        description={dict.experience.description.replace("{count}", String(experiences.length))}
        actions={
          <Link
            href="/admin/experience/new"
            className="inline-flex h-9 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" aria-hidden="true" />
            {dict.experience.add}
          </Link>
        }
      />

      <AdminTable
        headers={[
          dict.experience.tablePosition,
          dict.experience.tableCompany,
          dict.experience.tablePeriod,
          dict.experience.tableStatus,
        ]}
        empty={experiences.length === 0}
      >
        {experiences.map((experience) => (
          <tr key={experience.id} className="transition-colors hover:bg-surface-raised">
            <td className="px-4 py-3">
              <Link
                href={`/admin/experience/${experience.id}`}
                className="font-medium text-fg hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {experience.position}
              </Link>
            </td>
            <td className="px-4 py-3 text-fg-muted">{experience.company}</td>
            <td className="px-4 py-3 text-xs text-fg-subtle">
              {formatDateRange(
                experience.startDate,
                experience.endDate,
                experience.isCurrent,
                dict.locale,
              )}
            </td>
            <td className="px-4 py-3">
              <Badge variant={experience.isCurrent ? "accent" : "outline"}>
                {experience.isCurrent ? dict.common.current : dict.common.past}
              </Badge>
            </td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
