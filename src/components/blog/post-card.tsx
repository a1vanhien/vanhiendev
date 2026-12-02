import { CalendarDays, Clock } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { UploadAwareImage } from "@/components/shared/upload-aware-image";
import type { Locale } from "@/config/i18n";
import type { PostListItem } from "@/lib/queries/blog";
import { formatDate, toIsoString } from "@/lib/utils/format";

export interface PostCardProps {
  post: PostListItem;
  /** The active locale, used for the date and the reading-time label. */
  locale?: Locale;
  /** The locale prefix for links, e.g. "/en". */
  basePath?: string;
  /** Translated label for the reading time, e.g. "min read". */
  minReadLabel?: string;
}

export function PostCard({
  post,
  locale = "en",
  basePath = "/en",
  minReadLabel = "min read",
}: PostCardProps) {
  return (
    <Card interactive variant="glow" className="group flex h-full flex-col overflow-hidden">
      <Link
        href={`${basePath}/blog/${post.slug}`}
        className="flex h-full flex-col focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {post.coverImageUrl ? (
          <div className="relative aspect-[16/9] w-full overflow-hidden bg-surface-raised">
            <UploadAwareImage
              src={post.coverImageUrl}
              alt={`${post.title} cover`}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <span
              aria-hidden="true"
              className="accent-gradient absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100"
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
                  {formatDate(post.publishedAt, locale)}
                </time>
              </span>
            ) : null}
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              <span>
                {post.readingTimeMinutes} <span>{minReadLabel}</span>
              </span>
            </span>
          </div>
        </div>
      </Link>
    </Card>
  );
}
