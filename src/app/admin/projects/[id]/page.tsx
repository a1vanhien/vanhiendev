import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ProjectEditor } from "@/components/admin/project-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { prisma } from "@/lib/db";

/** The "edit project" page. */
export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const project = await prisma.project.findUnique({ where: { id } });

  if (!project) {
    notFound();
  }

  return (
    <>
      <Link
        href="/admin/projects"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to projects
      </Link>

      <AdminPageHeader title={project.title} description={`/${project.slug}`} />

      <ProjectEditor
        project={{
          id: project.id,
          slug: project.slug,
          title: project.title,
          summary: project.summary,
          description: project.description,
          problem: project.problem,
          solution: project.solution,
          thumbnailUrl: project.thumbnailUrl,
          githubUrl: project.githubUrl,
          liveUrl: project.liveUrl,
          isPublished: project.isPublished,
          isFeatured: project.isFeatured,
          order: project.order,
        }}
      />
    </>
  );
}
