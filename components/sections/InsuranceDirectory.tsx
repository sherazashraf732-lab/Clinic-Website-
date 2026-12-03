"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { insurancePlans } from "@/lib/data/insurance";
import { cn } from "@/lib/utils";

const categories = ["All", "Commercial", "Government", "Marketplace"] as const;

export function InsuranceDirectory() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("All");

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return insurancePlans.filter((plan) => {
      const matchesCategory = category === "All" || plan.category === category;
      const matchesQuery =
        !normalized ||
        plan.name.toLowerCase().includes(normalized) ||
        plan.shortName.toLowerCase().includes(normalized);
      return matchesCategory && matchesQuery;
    });
  }, [query, category]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="relative block w-full max-w-md">
          <span className="field-label">Search plans</span>
          <span className="relative block">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-mute"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Blue Cross, Medicare, Tricare…"
              className="field-input pl-10"
              aria-label="Search insurance plans"
            />
          </span>
        </label>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCategory(item)}
              aria-pressed={category === item}
              className={cn(
                "min-h-[40px] border px-3 font-mono text-[9.5px] uppercase tracking-[0.1em] transition-colors",
                category === item
                  ? "border-pine bg-pine text-bone"
                  : "border-ink/15 text-ink-soft hover:border-ink/40",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <p
        className="mt-4 font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute"
        aria-live="polite"
      >
        {filtered.length} plans shown · list reviewed quarterly
      </p>

      {filtered.length === 0 ? (
        <div className="mt-6 border border-dashed border-ink/20 p-6 text-[13px] text-ink-soft">
          No plan matches that search. Call (512) 555-0142 — participation changes and our
          list may lag the insurer&apos;s directory.
        </div>
      ) : (
        <ul className="mt-6 grid gap-x-8 gap-y-0 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((plan) => (
            <li
              key={plan.name}
              className="flex items-baseline justify-between gap-3 border-b border-ink/10 py-3"
            >
              <span className="text-[13.5px] text-ink">{plan.name}</span>
              <span className="shrink-0 font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                {plan.category}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
