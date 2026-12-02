import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PostEditor } from "@/components/admin/post-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { prisma } from "@/lib/db";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The "edit post" page. */
export default async function EditPostPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [post, dict] = await Promise.all([
    prisma.blogPost.findUnique({ where: { id } }),
    getAdminDictionary(),
  ]);

  if (!post) {
    notFound();
  }

  return (
    <>
      <Link
        href="/admin/blog"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {dict.common.backToBlog}
      </Link>

      <AdminPageHeader title={post.title} description={`/${post.slug}`} />

      <PostEditor
        post={{
          id: post.id,
          slug: post.slug,
          title: post.title,
          excerpt: post.excerpt,
          content: post.content,
          status: post.status,
          isFeatured: post.isFeatured,
          readingTimeMinutes: post.readingTimeMinutes,
        }}
      />
    </>
  );
}
