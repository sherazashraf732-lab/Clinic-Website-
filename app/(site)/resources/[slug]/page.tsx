import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock3 } from "lucide-react";
import { getPostBySlug, getRelatedPosts, posts } from "@/lib/data/posts";
import { formatDateLong, readingTime } from "@/lib/utils";
import { PageHeader } from "@/components/ui/PageHeader";
import { ArticleBody } from "@/components/ui/ArticleBody";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { CTA } from "@/components/sections/CTA";
import { JsonLd } from "@/components/seo/JsonLd";
import { articleJsonLd, breadcrumbJsonLd } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const post = getPostBySlug(params.slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/resources/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `/resources/${post.slug}`,
      publishedTime: post.date,
      authors: [post.author],
    },
  };
}

export default function PostPage({ params }: { params: { slug: string } }) {
  const post = getPostBySlug(params.slug);
  if (!post) notFound();
  const related = getRelatedPosts(post.slug);

  return (
    <>
      <JsonLd data={articleJsonLd(post)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Health journal", href: "/resources" },
          { name: post.title, href: `/resources/${post.slug}` },
        ])}
      />

      <PageHeader
        breadcrumbs={[
          { name: "Health journal", href: "/resources" },
          { name: post.category, href: "/resources" },
        ]}
        eyebrow={`${post.category} · ${formatDateLong(post.date)}`}
        title={post.title}
        description={<p className="max-w-prose">{post.excerpt}</p>}
      >
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink-mute">
          <span className="flex items-center gap-1.5">
            <Clock3 className="h-3 w-3" aria-hidden="true" />
            {readingTime(post.body)} min read
          </span>
          <span>
            {post.author} · {post.authorRole}
          </span>
          <Badge tone="neutral">Clinically reviewed</Badge>
        </div>
      </PageHeader>

      <div className="shell grid gap-12 py-12 lg:grid-cols-[1.4fr_0.6fr] lg:gap-16 lg:py-16">
        <article>
          <Reveal>
            <div className="border border-ink/12 bg-paper p-5">
              <p className="eyebrow mb-3">Key points</p>
              <ul className="space-y-2">
                {post.keyPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2.5 text-[13px] leading-relaxed text-ink-soft"
                  >
                    <span
                      className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                      aria-hidden="true"
                    />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <div className="mt-8">
            <ArticleBody body={post.body} />
          </div>

          <div className="mt-10 border-t border-ink/10 pt-5">
            <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
              Written by {post.author}, {post.authorRole} at Northfield Family Medicine.
              General information only — book a visit for advice about your own health.
            </p>
          </div>
        </article>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-3">Keep reading</p>
          <ul className="divide-y divide-ink/10 border-y border-ink/10">
            {related.map((item) => (
              <li key={item.slug}>
                <Link href={`/resources/${item.slug}`} className="group block py-4">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-accent-text">
                    {item.category}
                  </p>
                  <p className="mt-1.5 font-display text-[1.05rem] font-medium leading-snug text-ink group-hover:text-accent-text">
                    {item.title}
                  </p>
                  <p className="mt-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                    {readingTime(item.body)} min read
                  </p>
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/resources"
            className="link-draw mt-5 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.11em] text-ink"
          >
            All articles
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </aside>
      </div>

      <CTA />
    </>
  );
}
