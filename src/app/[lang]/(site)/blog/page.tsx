import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/shared/reveal";
import { SectionHeading } from "@/components/shared/section-heading";
import { BlogList } from "@/components/blog/blog-list";
import { getDictionary } from "@/lib/i18n/get-dictionary";
import { getPublishedPosts, getBlogCategories, getBlogTags } from "@/lib/queries/blog";
import { buildOpenGraph } from "@/lib/seo/metadata";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return {
    title: dict.meta.blogTitle,
    description: dict.meta.blogDescription,
    alternates: {
      canonical: `/${dict.locale}/blog`,
      languages: { en: "/en/blog", vi: "/vi/blog" },
    },
    openGraph: buildOpenGraph({
      locale: dict.locale,
      path: `/${dict.locale}/blog`,
      title: dict.meta.blogTitle,
      description: dict.meta.blogDescription,
    }),
  };
}

export default async function BlogPage() {
  const [dict, posts, categories, tags] = await Promise.all([
    getDictionary(),
    getPublishedPosts(),
    getBlogCategories(),
    getBlogTags(),
  ]);

  const basePath = `/${dict.locale}`;

  return (
    <>
      <section className="border-b border-border">
        <Container size="lg">
          <div className="py-16 sm:py-20">
            <Reveal>
              <SectionHeading
                level={1}
                eyebrow={dict.blog.eyebrow}
                title={dict.blog.title}
                description={dict.blog.description}
              />
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="py-16">
        <Container size="lg">
          <BlogList
            posts={posts}
            basePath={basePath}
            locale={dict.locale}
            categories={categories.map((category) => ({
              id: category.id,
              name: category.name,
              slug: category.slug,
              count: category._count.posts,
            }))}
            tags={tags.map((tag) => ({
              id: tag.id,
              name: tag.name,
              slug: tag.slug,
              count: tag._count.posts,
            }))}
            labels={{
              searchPlaceholder: dict.blog.searchPlaceholder,
              searchLabel: dict.blog.searchLabel,
              filterByCategory: dict.blog.filterByCategory,
              filterByTag: dict.blog.filterByTag,
              emptyTitle: dict.blog.emptyTitle,
              emptyDescription: dict.blog.emptyDescription,
              clearFilters: dict.blog.clearFilters,
              minRead: dict.common.minRead,
            }}
          />
        </Container>
      </section>
    </>
  );
}
