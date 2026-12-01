import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminTable } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { getAdminSkills } from "@/lib/queries/admin";

/** The skills list. */
export default async function AdminSkillsPage() {
  const skills = await getAdminSkills();

  return (
    <>
      <AdminPageHeader
        title="Skills"
        description={`${skills.length} skill${skills.length === 1 ? "" : "s"} in total.`}
        actions={
          <Link
            href="/admin/skills/new"
            className="inline-flex h-9 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add skill
          </Link>
        }
      />

      <AdminTable headers={["Name", "Category", "Level", "Order"]} empty={skills.length === 0}>
        {skills.map((skill) => (
          <tr key={skill.id} className="transition-colors hover:bg-surface-raised">
            <td className="px-4 py-3">
              <Link
                href={`/admin/skills/${skill.id}`}
                className="font-medium text-fg hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {skill.name}
              </Link>
            </td>
            <td className="px-4 py-3">
              <Badge variant="outline">{skill.category}</Badge>
            </td>
            <td className="px-4 py-3">
              <span aria-label={`Level ${skill.level} of 5`}>
                {"●".repeat(skill.level)}
                <span className="text-fg-subtle">{"●".repeat(5 - skill.level)}</span>
              </span>
            </td>
            <td className="px-4 py-3 text-xs text-fg-subtle">{skill.order}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
