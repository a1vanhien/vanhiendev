import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PostEditor } from "@/components/admin/post-editor";
import { AdminPageHeader } from "@/components/admin/admin-ui";

/** The "new post" page. */
export default function NewPostPage() {
  return (
    <>
      <Link
        href="/admin/blog"
        className="inline-flex items-center gap-1.5 text-sm text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="size-3.5" aria-hidden="true" />
        Back to blog
      </Link>

      <AdminPageHeader title="New post" description="Write a new article for your blog." />

      <PostEditor />
    </>
  );
}
