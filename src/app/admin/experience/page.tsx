import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminTable } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { getAdminExperience } from "@/lib/queries/admin";
import { formatDateRange } from "@/lib/utils/format";

/** The work-experience list. */
export default async function AdminExperiencePage() {
  const experiences = await getAdminExperience();

  return (
    <>
      <AdminPageHeader
        title="Experience"
        description={`${experiences.length} role${experiences.length === 1 ? "" : "s"} in total.`}
        actions={
          <Link
            href="/admin/experience/new"
            className="inline-flex h-9 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add role
          </Link>
        }
      />

      <AdminTable headers={["Position", "Company", "Period", "Status"]} empty={experiences.length === 0}>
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
              {formatDateRange(experience.startDate, experience.endDate, experience.isCurrent)}
            </td>
            <td className="px-4 py-3">
              <Badge variant={experience.isCurrent ? "accent" : "outline"}>
                {experience.isCurrent ? "Current" : "Past"}
              </Badge>
            </td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
