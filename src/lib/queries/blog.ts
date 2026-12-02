import "server-only";

import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";
import { logDatabaseUnavailable, throwIfDatabaseUnavailable } from "@/lib/queries/helpers";
import { toDate, withDateFields } from "@/lib/utils/date";

export const BLOG_TAG = "blog";

export interface PostListItem {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  readingTimeMinutes: number;
  isFeatured: boolean;
  viewCount: number;
  category: { id: string; name: string; slug: string } | null;
  tags: { id: string; name: string; slug: string }[];
}

const listSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImageUrl: true,
  publishedAt: true,
  readingTimeMinutes: true,
  isFeatured: true,
  viewCount: true,
  category: { select: { id: true, name: true, slug: true } },
  tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
} as const;

function toListItem(post: {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: Date | null;
  readingTimeMinutes: number;
  isFeatured: boolean;
  viewCount: number;
  category: { id: string; name: string; slug: string } | null;
  tags: { tag: { id: string; name: string; slug: string } }[];
}): PostListItem {
  return {
    ...post,
    // `unstable_cache` JSON-serialises its result, so a cached `publishedAt`
    // arrives as an ISO string. Rehydrate it so the type is always `Date`.
    publishedAt: toDate(post.publishedAt),
    tags: post.tags.map((link) => link.tag),
  };
}

/** All published posts, newest first. */
export const getPublishedPosts = unstable_cache(
  async (): Promise<PostListItem[]> => {
    try {
      const posts = await prisma.blogPost.findMany({
        where: { status: "published" },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        select: listSelect,
      });
      return posts.map(toListItem);
    } catch (error) {
      logDatabaseUnavailable("blog posts", error);
      return [];
    }
  },
  ["published-posts"],
  { tags: [BLOG_TAG] },
);

/** The most recent published posts — used on the home page. */
export const getLatestPosts = unstable_cache(
  async (limit = 3): Promise<PostListItem[]> => {
    try {
      const posts = await prisma.blogPost.findMany({
        where: { status: "published" },
        orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
        take: limit,
        select: listSelect,
      });
      return posts.map(toListItem);
    } catch (error) {
      logDatabaseUnavailable("latest posts", error);
      return [];
    }
  },
  ["latest-posts"],
  { tags: [BLOG_TAG] },
);

/**
 * The number of published posts.
 *
 * Used by the home-page hero, which shows a headline counter.
 */
export const getPublishedPostCount = unstable_cache(
  async (): Promise<number> => {
    try {
      return await prisma.blogPost.count({ where: { status: "published" } });
    } catch (error) {
      logDatabaseUnavailable("post count", error);
      return 0;
    }
  },
  ["published-post-count"],
  { tags: [BLOG_TAG] },
);

/** A single published post by slug. */
export const getPostBySlug = unstable_cache(
  async (slug: string) => {
    try {
      const post = await prisma.blogPost.findFirst({
        where: { slug, status: "published" },
        include: {
          category: { select: { id: true, name: true, slug: true } },
          tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
        },
      });

      if (!post) return null;

      // Rehydrate the date fields — see `toDate` for why this is necessary.
      return withDateFields(post, "publishedAt", "createdAt", "updatedAt");
    } catch (error) {
      // A connectivity failure must NOT be reported as "not found": during
      // `next build` that would bake a permanent 404 page for a route that
      // actually exists.
      throwIfDatabaseUnavailable("blog post detail", error);
      logDatabaseUnavailable("blog post detail", error);
      return null;
    }
  },
  ["post-by-slug"],
  { tags: [BLOG_TAG] },
);

/** Every published post slug — used by `generateStaticParams`. */
export const getPublishedPostSlugs = unstable_cache(
  async (): Promise<string[]> => {
    try {
      const posts = await prisma.blogPost.findMany({
        where: { status: "published" },
        select: { slug: true },
      });
      return posts.map((post) => post.slug);
    } catch (error) {
      logDatabaseUnavailable("blog post slugs", error);
      return [];
    }
  },
  ["published-post-slugs"],
  { tags: [BLOG_TAG] },
);

/** All blog categories with their post counts. */
export const getBlogCategories = unstable_cache(
  async () => {
    try {
      return await prisma.blogCategory.findMany({
        orderBy: { order: "asc" },
        include: { _count: { select: { posts: true } } },
      });
    } catch (error) {
      logDatabaseUnavailable("blog categories", error);
      return [];
    }
  },
  ["blog-categories"],
  { tags: [BLOG_TAG] },
);

/** All blog tags with their post counts. */
export const getBlogTags = unstable_cache(
  async () => {
    try {
      return await prisma.blogTag.findMany({
        include: { _count: { select: { posts: true } } },
        orderBy: { name: "asc" },
      });
    } catch (error) {
      logDatabaseUnavailable("blog tags", error);
      return [];
    }
  },
  ["blog-tags"],
  { tags: [BLOG_TAG] },
);
