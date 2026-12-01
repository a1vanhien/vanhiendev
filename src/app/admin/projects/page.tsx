import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminTable } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { getAdminProjects } from "@/lib/queries/admin";
import { formatDate } from "@/lib/utils/format";

/**
 * The project list.
 *
 * Every row links to the editor, so the list is the entry point for every
 * project change.
 */
export default async function AdminProjectsPage() {
  const projects = await getAdminProjects();

  return (
    <>
      <AdminPageHeader
        title="Projects"
        description={`${projects.length} project${projects.length === 1 ? "" : "s"} in total.`}
        actions={
          <Link
            href="/admin/projects/new"
            className="inline-flex h-9 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" aria-hidden="true" />
            New project
          </Link>
        }
      />

      <AdminTable headers={["Title", "Slug", "Status", "Updated"]} empty={projects.length === 0}>
        {projects.map((project) => (
          <tr key={project.id} className="transition-colors hover:bg-surface-raised">
            <td className="px-4 py-3">
              <Link
                href={`/admin/projects/${project.id}`}
                className="font-medium text-fg hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {project.title}
              </Link>
              {project.isFeatured ? (
                <Badge variant="accent" className="ml-2">
                  Featured
                </Badge>
              ) : null}
            </td>
            <td className="px-4 py-3 font-mono text-xs text-fg-muted">/{project.slug}</td>
            <td className="px-4 py-3">
              <Badge variant={project.isPublished ? "success" : "outline"}>
                {project.isPublished ? "Published" : "Draft"}
              </Badge>
            </td>
            <td className="px-4 py-3 text-xs text-fg-subtle">{formatDate(project.updatedAt)}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
