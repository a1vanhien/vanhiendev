"use client";

import { Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { PostCard } from "@/components/blog/post-card";
import { EmptyState } from "@/components/ui/empty-state";
import { cn } from "@/lib/utils/cn";
import type { PostListItem } from "@/lib/queries/blog";
import type { Locale } from "@/config/i18n";

export interface BlogListProps {
  posts: PostListItem[];
  basePath: string;
  locale: Locale;
  categories: { id: string; name: string; slug: string; count: number }[];
  tags: { id: string; name: string; slug: string; count: number }[];
  labels: {
    searchPlaceholder: string;
    searchLabel: string;
    filterByCategory: string;
    filterByTag: string;
    emptyTitle: string;
    emptyDescription: string;
    clearFilters: string;
    minRead: string;
  };
}

/**
 * The blog index with client-side search and filtering.
 *
 * Search matches the title, the excerpt and the tag names. Filtering can be
 * combined: a category **and** a tag narrows the list further.
 */
export function BlogList({ posts, basePath, locale, categories, tags, labels }: BlogListProps) {
  const [query, setQuery] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [tagId, setTagId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return posts.filter((post) => {
      if (categoryId && post.category?.id !== categoryId) return false;
      if (tagId && !post.tags.some((tag) => tag.id === tagId)) return false;

      if (!needle) return true;

      return (
        post.title.toLowerCase().includes(needle) ||
        post.excerpt.toLowerCase().includes(needle) ||
        post.tags.some((tag) => tag.name.toLowerCase().includes(needle))
      );
    });
  }, [posts, query, categoryId, tagId]);

  const hasFilters = query.trim() !== "" || categoryId !== null || tagId !== null;

  const filterButtonClass = (active: boolean): string =>
    cn(
      "inline-flex h-8 items-center rounded-pill border px-3 text-xs font-medium transition-colors",
      "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
      active
        ? "border-accent bg-accent-soft text-accent"
        : "border-border bg-surface text-fg-muted hover:border-accent/50 hover:text-fg",
    );

  return (
    <div className="flex flex-col gap-10">
      {/* Search */}
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-fg-subtle"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={labels.searchPlaceholder}
          aria-label={labels.searchLabel}
          className={cn(
            "h-10 w-full rounded-pill border border-border bg-surface pl-9 pr-9 text-sm text-fg",
            "placeholder:text-fg-subtle",
            "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          )}
        />
        {query ? (
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label={labels.clearFilters}
            className="absolute right-2 top-1/2 inline-flex size-6 -translate-y-1/2 items-center justify-center rounded-pill text-fg-subtle transition-colors hover:text-fg"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {/* Category filter */}
      {categories.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-fg-muted">{labels.filterByCategory}</p>
          <ul className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category.id}>
                <button
                  type="button"
                  onClick={() => setCategoryId(category.id === categoryId ? null : category.id)}
                  aria-pressed={categoryId === category.id}
                  className={filterButtonClass(categoryId === category.id)}
                >
                  {category.name}
                  <span className="ml-1.5 text-[10px] opacity-70">{category.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Tag filter */}
      {tags.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="text-sm font-medium text-fg-muted">{labels.filterByTag}</p>
          <ul className="flex flex-wrap gap-2">
            {tags.map((tag) => (
              <li key={tag.id}>
                <button
                  type="button"
                  onClick={() => setTagId(tag.id === tagId ? null : tag.id)}
                  aria-pressed={tagId === tag.id}
                  className={filterButtonClass(tagId === tag.id)}
                >
                  {tag.name}
                  <span className="ml-1.5 text-[10px] opacity-70">{tag.count}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Results */}
      {visible.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              locale={locale}
              basePath={basePath}
              minReadLabel={labels.minRead}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          title={labels.emptyTitle}
          description={labels.emptyDescription}
          action={
            hasFilters ? (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategoryId(null);
                  setTagId(null);
                }}
                className="rounded-pill border border-border bg-surface px-4 py-2 text-sm font-medium text-fg transition-colors hover:bg-surface-raised"
              >
                {labels.clearFilters}
              </button>
            ) : undefined
          }
        />
      )}
    </div>
  );
}
