import Link from "next/link";
import { Plus } from "lucide-react";
import { AdminPageHeader, AdminTable } from "@/components/admin/admin-ui";
import { Badge } from "@/components/ui/badge";
import { getAdminPosts } from "@/lib/queries/admin";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";
import { formatDate } from "@/lib/utils/format";

/** The blog post list. */
export default async function AdminBlogPage() {
  const [posts, dict] = await Promise.all([getAdminPosts(), getAdminDictionary()]);

  return (
    <>
      <AdminPageHeader
        title={dict.blog.title}
        description={dict.blog.description.replace("{count}", String(posts.length))}
        actions={
          <Link
            href="/admin/blog/new"
            className="inline-flex h-9 items-center gap-2 rounded-pill bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" aria-hidden="true" />
            {dict.blog.new}
          </Link>
        }
      />

      <AdminTable
        headers={[
          dict.blog.tableTitle,
          dict.blog.tableSlug,
          dict.blog.tableStatus,
          dict.blog.tablePublished,
          dict.blog.tableUpdated,
        ]}
        empty={posts.length === 0}
      >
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
                  {dict.common.featured}
                </Badge>
              ) : null}
            </td>
            <td className="px-4 py-3 font-mono text-xs text-fg-muted">/{post.slug}</td>
            <td className="px-4 py-3">
              <Badge variant={post.status === "published" ? "success" : "warning"}>
                {post.status === "published" ? dict.common.published : dict.common.draft}
              </Badge>
            </td>
            <td className="px-4 py-3 text-xs text-fg-subtle">
              {post.publishedAt ? formatDate(post.publishedAt, dict.locale) : "—"}
            </td>
            <td className="px-4 py-3 text-xs text-fg-subtle">{formatDate(post.updatedAt, dict.locale)}</td>
          </tr>
        ))}
      </AdminTable>
    </>
  );
}
