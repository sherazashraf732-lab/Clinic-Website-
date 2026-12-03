import { FileWarning } from "lucide-react";
import type { LegalPage } from "@/lib/api/types";
import { PageHeader } from "@/components/ui/PageHeader";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function LegalPageView({ page }: { page: LegalPage }) {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Home", href: "/" },
          { name: page.title, href: `/${page.slug}` },
        ])}
      />
      <PageHeader
        breadcrumbs={[{ name: page.title, href: `/${page.slug}` }]}
        eyebrow={`Updated ${page.updated}`}
        title={page.title}
        description={<p className="max-w-prose">{page.intro}</p>}
      />

      <div className="shell grid gap-10 py-12 lg:grid-cols-[220px_1fr] lg:gap-16 lg:py-16">
        <nav aria-label="On this page" className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow mb-3">On this page</p>
          <ol className="space-y-1.5 border-l border-ink/10">
            {page.sections.map((section, index) => (
              <li key={section.heading}>
                <a
                  href={`#${slugify(section.heading)}`}
                  className="link-draw block border-l border-transparent py-0.5 pl-3 text-[12.5px] leading-snug text-ink-soft hover:text-ink"
                >
                  <span className="readout mr-1.5 font-mono text-[9px] text-ink-mute">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  {section.heading}
                </a>
              </li>
            ))}
          </ol>
          <p className="mt-6 border-t border-ink/10 pt-4 font-mono text-[8.5px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
            Questions: care@northfieldfamilymed.example
          </p>
        </nav>

        <div className="min-w-0 max-w-[68ch]">
          <div className="flex items-start gap-3 border border-accent/30 bg-accent/[0.05] p-4">
            <FileWarning
              className="mt-0.5 h-4 w-4 shrink-0 text-accent-text"
              aria-hidden="true"
            />
            <p className="text-[12.5px] leading-relaxed text-ink-soft">
              <strong className="font-medium text-ink">Draft for review.</strong> This
              page contains placeholder legal text prepared for a demonstration site. It
              is not legal advice and must be reviewed by the practice&apos;s attorney and
              Privacy Officer before publication.
            </p>
          </div>

          <div className="mt-8">
            {page.sections.map((section, index) => (
              <section
                key={section.heading}
                id={slugify(section.heading)}
                className={cn(
                  "border-t border-ink/10 py-7",
                  index === 0 && "border-t-0 pt-0",
                )}
              >
                <h2 className="font-display text-[1.35rem] font-medium text-ink">
                  {section.heading}
                </h2>
                <div className="mt-3 space-y-3">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 30)}
                      className="text-[14px] leading-[1.75] text-ink-soft"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.list ? (
                  <ul className="mt-4 space-y-2">
                    {section.list.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-ink-soft"
                      >
                        <span
                          className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent"
                          aria-hidden="true"
                        />
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-6 border-t border-ink/10 pt-4">
            <p className="font-mono text-[8.5px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute">
              Draft text for review · effective date shown is fictional.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
