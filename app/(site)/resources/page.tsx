import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/motion/Reveal";
import { Badge } from "@/components/ui/Badge";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { posts } from "@/lib/data/posts";
import { formatDateLong, readingTime } from "@/lib/utils";
import { CTA } from "@/components/sections/CTA";

export const metadata: Metadata = {
  title: "Health journal",
  description:
    "Plain-language health writing from the clinicians at Northfield Family Medicine: flu season, blood pressure basics, preparing for a physical, and telehealth versus urgent care.",
  alternates: { canonical: "/resources" },
  openGraph: {
    title: "Health journal · Northfield Family Medicine",
    description:
      "Plain-language articles from our clinicians, written for Austin patients.",
    url: "/resources",
  },
};

export default function ResourcesPage() {
  const [featured, ...rest] = posts;

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: "Health journal", href: "/resources" },
        ])}
      />

      <PageHeader
        breadcrumbs={[{ name: "Health journal", href: "/resources" }]}
        eyebrow="Health journal"
        title={
          <>
            Plain language,
            <br />
            no scare tactics.
          </>
        }
        description={
          <p>
            Short, practical writing from the clinicians who see these questions every
            day. No listicles, no supplement ads, no 8,000-word SEO essays.
          </p>
        }
      />

      <section className="border-b border-ink/10 bg-bone py-12 md:py-16">
        <div className="shell">
          <Reveal>
            <article className="grid gap-6 border-b border-ink/15 pb-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <div>
                <div className="flex items-center gap-3">
                  <Badge tone="accent">{featured.category}</Badge>
                  <span className="font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute">
                    {formatDateLong(featured.date)} · {readingTime(featured.body)} min
                    read
                  </span>
                </div>
                <h2 className="mt-5 max-w-[22ch] font-display text-[clamp(1.9rem,4vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.03em] text-ink">
                  <Link
                    href={`/resources/${featured.slug}`}
                    className="hover:text-accent-text"
                  >
                    {featured.title}
                  </Link>
                </h2>
                <p className="mt-4 max-w-prose text-body text-ink-soft">
                  {featured.excerpt}
                </p>
              </div>
              <div className="flex flex-col items-start justify-end gap-4 border-t border-ink/10 pt-4 lg:border-l lg:border-t-0 lg:pl-8">
                <p className="font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute">
                  {featured.author} · {featured.authorRole}
                </p>
                <Link
                  href={`/resources/${featured.slug}`}
                  className="link-draw inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink"
                >
                  Read the article
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          </Reveal>

          <ul className="mt-4 grid gap-x-10 gap-y-8 md:grid-cols-3">
            {rest.map((post) => (
              <Reveal key={post.slug}>
                <li className="group flex h-full flex-col border-t border-ink/15 pt-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[9px] uppercase tracking-[0.11em] text-accent-text">
                      {post.category}
                    </span>
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                      {readingTime(post.body)} min
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-[1.25rem] font-medium leading-snug text-ink">
                    <Link
                      href={`/resources/${post.slug}`}
                      className="group-hover:text-accent-text"
                    >
                      {post.title}
                    </Link>
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-ink-soft">
                    {post.excerpt}
                  </p>
                  <p className="mt-auto pt-4 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                    {post.author} · {formatDateLong(post.date)}
                  </p>
                </li>
              </Reveal>
            ))}
          </ul>

          <p className="mt-10 border-t border-ink/10 pt-4 font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
            Health information on this site is general and not a substitute for care from
            a clinician who knows your history.
          </p>
        </div>
      </section>

      <CTA />
    </>
  );
}
