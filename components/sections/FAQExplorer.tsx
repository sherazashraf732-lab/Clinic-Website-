"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { faqCategories, faqs } from "@/lib/data/faqs";
import type { FaqCategory } from "@/lib/api/types";
import { Tabs } from "@/components/ui/Tabs";
import { Accordion } from "@/components/ui/Accordion";
import { cn } from "@/lib/utils";

export function FAQExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<FaqCategory | "All">("All");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return faqs.filter((faq) => {
      const matchesCategory = category === "All" || faq.category === category;
      const matchesQuery =
        !normalized ||
        faq.question.toLowerCase().includes(normalized) ||
        faq.answer.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  const tabs = useMemo(
    () =>
      faqCategories.map((item) => ({
        id: item,
        label: item,
        count:
          item === "All"
            ? faqs.length
            : faqs.filter((faq) => faq.category === item).length,
      })),
    [],
  );

  return (
    <div className="shell py-10 md:py-14">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
        <label className="relative block max-w-xl">
          <span className="field-label">Search questions</span>
          <span className="relative block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="refill, insurance, records, telehealth…"
              className="field-input pl-10"
              aria-label="Search frequently asked questions"
            />
          </span>
        </label>
        <p className="font-mono text-[9px] uppercase leading-relaxed tracking-[0.1em] text-ink-mute lg:text-right">
          {filtered.length} of {faqs.length} answers · updated quarterly
        </p>
      </div>

      <div className="mt-5">
        <Tabs
          tabs={tabs}
          active={category}
          onChange={(id) => setCategory(id as FaqCategory | "All")}
          ariaLabel="FAQ categories"
          className={cn("gap-1.5")}
        />
      </div>

      <div
        className="mt-7"
        role="tabpanel"
        id={`panel-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
        aria-labelledby={`tab-${category.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
      >
        {filtered.length === 0 ? (
          <div className="border border-dashed border-ink/20 p-8 text-center">
            <p className="text-[14px] text-ink-soft">
              Nothing matches “{query}” in{" "}
              {category === "All" ? "any category" : category}.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setCategory("All");
              }}
              className="mt-3 font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink underline underline-offset-4 hover:text-accent-text"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <Accordion
            key={`${category}-${query}`}
            items={filtered.map((faq) => ({
              id: faq.id,
              question: faq.question,
              answer: faq.answer,
            }))}
          />
        )}
      </div>

      <div className="mt-10 border-t border-ink/10 pt-5">
        <p className="text-[13px] text-ink-soft">
          Still stuck? Call the front desk at{" "}
          <a href="tel:+15125550142" className="text-ink underline underline-offset-4">
            (512) 555-0142
          </a>{" "}
          — a person answers.
        </p>
      </div>
    </div>
  );
}
