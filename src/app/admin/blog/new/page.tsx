import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostEditor } from "@/components/admin/post-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";
import { getAdminDictionary } from "@/lib/i18n/admin-dictionary";

/** The "new post" page. */
export default async function NewPostPage() {
  const dict = await getAdminDictionary();

  return (
    <>
      <Link
        href="/admin/blog"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        {dict.common.backToBlog}
      </Link>

      <AdminPageHeader title={dict.blog.new} description={dict.blog.description} />

      <PostEditor />
    </>
  );
}
