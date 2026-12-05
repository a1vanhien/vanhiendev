import { NextResponse } from "next/server";
import { getLatestPosts } from "@/lib/queries/blog";
import { publicEnv } from "@/lib/env";

/**
 * The public blog feed consumed by the desktop application.
 *
 * The client asks for the latest posts and shows them in its news panel:
 *
 *   GET /api/public/posts?limit=5
 *
 * The answer mirrors the shape the client expects:
 *
 *   { "posts": [{ "title", "slug", "excerpt", "image", "date", "url" }] }
 *
 * The endpoint is deliberately unauthenticated — it only exposes published
 * posts, and the client treats any failure as "no news".
 */

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<NextResponse> {
  const url = new URL(request.url);
  const raw = Number.parseInt(url.searchParams.get("limit") ?? "5", 10);
  const limit = Number.isFinite(raw) ? Math.min(Math.max(raw, 1), 20) : 5;

  const posts = await getLatestPosts(limit);

  const base = publicEnv.siteUrl.replace(/\/+$/, "");

  return NextResponse.json(
    {
      posts: posts.map((post) => ({
        title: post.title,
        slug: post.slug,
        excerpt: post.excerpt,
        image: post.coverImageUrl ?? "",
        date: (post.publishedAt ?? new Date()).toISOString(),
        url: `${base}/blog/${post.slug}`,
      })),
    },
    { headers: { "Cache-Control": "public, max-age=300" } },
  );
}
