import { CalendarDays, Clock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { PostListItem } from "@/lib/queries/blog";
import { formatDate, toIsoString } from "@/lib/utils/format";

export interface PostCardProps {
  post: PostListItem;
}

export function PostCard({ post }: PostCardProps) {
  return (
    <Card interactive className="group flex h-full flex-col overflow-hidden">
      <Link
        href={`/blog/${post.slug}`}
        className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {post.coverImageUrl ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-raised">
            <Image
              src={post.coverImageUrl}
              alt={`${post.title} cover`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </div>
        ) : null}

        <div className="flex flex-1 flex-col gap-3 p-6">
          {post.category ? (
            <div>
              <Badge variant="accent">{post.category.name}</Badge>
            </div>
          ) : null}

          <h3 className="font-semibold tracking-tight transition-colors group-hover:text-accent">
            {post.title}
          </h3>

          <p className="line-clamp-3 text-sm text-fg-muted">{post.excerpt}</p>

          <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-3 text-xs text-fg-subtle">
            {post.publishedAt ? (
              <span className="inline-flex items-center gap-1.5">
                <CalendarDays className="size-3.5" aria-hidden="true" />
                <time dateTime={toIsoString(post.publishedAt) ?? undefined}>
                  {formatDate(post.publishedAt)}
                </time>
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {post.readingTimeMinutes} min read
            </span>
          </div>
        </div>
      </Link>
    </Card>
  );
}
