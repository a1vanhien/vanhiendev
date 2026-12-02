import { ArrowLeft, CalendarDays, Clock } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Container } from "@/components/layout/container";
import { Markdown } from "@/components/blog/markdown";
import { PostCard } from "@/components/blog/post-card";
import { UploadAwareImage } from "@/components/shared/upload-aware-image";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getPostBySlug, getPublishedPostSlugs, getPublishedPosts } from "@/lib/queries/blog";
import { DatabaseUnavailableError } from "@/lib/db/errors";
import { buildOpenGraph } from "@/lib/seo/metadata";
import { formatFullDate, toIsoString } from "@/lib/utils/format";

interface BlogPostPageProps {
  params: Promise<{ lang: string; slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getPublishedPostSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { lang, slug } = await params;
  const post = await getPostBySlug(slug);
  const locale = lang === "vi" ? "vi" : "en";

  if (!post) return { title: "Article" };

  return {
    title: post.seoTitle ?? post.title,
    description: post.seoDescription ?? post.excerpt,
    alternates: {
      canonical: `/${locale}/blog/${slug}`,
      languages: {
        en: `/en/blog/${slug}`,
        vi: `/vi/blog/${slug}`,
      },
    },
    openGraph: buildOpenGraph({
      locale,
      path: `/${locale}/blog/${slug}`,
      title: post.seoTitle ?? post.title,
      description: post.seoDescription ?? post.excerpt,
      type: "article",
      images: post.seoImageUrl
        ? [post.seoImageUrl]
        : post.coverImageUrl
          ? [post.coverImageUrl]
          : [],
    }),
  };
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const dict = await getDictionary();

  let post: Awaited<ReturnType<typeof getPostBySlug>>;
  let allPosts: Awaited<ReturnType<typeof getPublishedPosts>>;

  try {
    [post, allPosts] = await Promise.all([getPostBySlug(slug), getPublishedPosts()]);
  } catch (error) {
    // The database was unreachable. Calling `notFound()` here would bake a
    // permanent 404 page into the build output for a post that does exist, and
    // the failed lookup would be cached by `unstable_cache`. Failing the build
    // is the honest signal instead.
    if (error instanceof DatabaseUnavailableError) {
      console.error(
        `[blog] "${slug}" could not be rendered because the database is unavailable.`,
      );
    }
    throw error;
  }

  if (!post) {
    notFound();
  }

  const locale = dict.locale;
  const basePath = `/${locale}`;
  const related = allPosts.filter((item) => item.slug !== post.slug).slice(0, 3);

  return (
    <>
      {/* Header */}
      <section className="border-b border-border">
        <Container size="md">
          <div className="flex flex-col gap-6 py-12 sm:py-16">
            <Link
              href={`${basePath}/blog`}
              className="inline-flex w-fit items-center gap-1.5 text-sm text-fg-muted transition-colors hover:text-fg"
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              {dict.blog.backToBlog}
            </Link>

            <div className="flex flex-col gap-4">
              {post.category ? (
                <div>
                  <Badge variant="accent">{post.category.name}</Badge>
                </div>
              ) : null}

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                {post.title}
              </h1>

              <p className="text-lg text-fg-muted">{post.excerpt}</p>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-sm text-fg-subtle">
                {post.publishedAt ? (
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="size-4" aria-hidden="true" />
                    <time dateTime={toIsoString(post.publishedAt) ?? undefined}>
                      {formatFullDate(post.publishedAt, locale)}
                    </time>
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="size-4" aria-hidden="true" />
                  {post.readingTimeMinutes} {dict.common.minRead}
                </span>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Cover */}
      {post.coverImageUrl ? (
        <section className="py-10">
          <Container size="lg">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-card border border-border bg-surface-raised">
              <UploadAwareImage
                src={post.coverImageUrl}
                alt={`${post.title} cover`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1200px"
                className="object-cover"
              />
            </div>
          </Container>
        </section>
      ) : null}

      {/* Content */}
      <section className="py-10">
        <Container size="md">
          <Markdown headingOffset={1}>{post.content}</Markdown>

          {post.tags.length > 0 ? (
            <ul className="mt-10 flex flex-wrap gap-2 border-t border-border pt-6">
              {post.tags.map((link) => (
                <li key={link.tag.id}>
                  <Badge variant="outline">{link.tag.name}</Badge>
                </li>
              ))}
            </ul>
          ) : null}
        </Container>
      </section>

      {/* Related posts */}
      {related.length > 0 ? (
        <section className="border-t border-border py-12">
          <Container size="lg">
            <div className="flex flex-col gap-6">
              <h2 className="text-xl font-bold tracking-tight">{dict.blog.relatedPosts}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <PostCard
                    key={item.id}
                    post={item}
                    locale={locale}
                    basePath={basePath}
                    minReadLabel={dict.common.minRead}
                  />
                ))}
              </div>
            </div>
          </Container>
        </section>
      ) : null}
    </>
  );
}
