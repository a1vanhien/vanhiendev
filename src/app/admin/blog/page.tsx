import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminTable } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { getAdminPosts } from "@/lib/queries/admin";
import { formatDate } from "@/lib/utils/format";

/** The blog post list. */
export default async function AdminBlogPage() {
  const posts = await getAdminPosts();

  return (
    <>
      <AdminPageHeader
        title="Blog"
        description={`${posts.length} post${posts.length === 1 ? "" : "s"} in total.`}
        actions={
          <Link
            href="/admin/blog/new"
            className="inline-flex h-9 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" aria-hidden="true" />
            New post
          </Link>
        }
      />

      <AdminTable headers={["Title", "Slug", "Status", "Published", "Updated"]} empty={posts.length === 0}>
        {posts.map((post) => (
          <tr key={post.id} className="transition-colors hover:bg-surface-raised">
            <td className="px-4 py-3">
              <Link
                href={`/admin/blog/${post.id}`}
                className="font-medium text-fg hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {post.title}
              </Link>
              {post.isFeatured ? (
                <Badge variant="accent" className="ml-2">
                  Featured
                </Badge>
              ) : null}
            </td>
            <td className="px-4 py-3 font-mono text-xs text-fg-muted">/{post.slug}</td>
            <td className="px-4 py-3">
              <Badge variant={post.status === "published" ? "success" : "warning"}>
                {post.status}
              </Badge>
            </td>
            <td className="px-4 py-3 text-xs text-fg-subtle">
              {post.publishedAt ? formatDate(post.publishedAt) : "—"}
            </td>
            <td className="px-4 py-3 text-xs text-fg-subtle">{formatDate(post.updatedAt)}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
