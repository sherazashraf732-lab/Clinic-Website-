"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ServiceCategory } from "@/lib/api/types";
import { services, serviceCategories } from "@/lib/data/services";
import { SpotlightGrid, SpotlightCard } from "@/components/ui/SpotlightGrid";
import { cn } from "@/lib/utils";

export function ServicesExplorer() {
  const [category, setCategory] = useState<ServiceCategory | "All">("All");

  const filtered = useMemo(
    () =>
      category === "All"
        ? services
        : services.filter((service) => service.categories.includes(category)),
    [category],
  );

  return (
    <div className="shell py-10 md:py-14">
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter services"
      >
        {serviceCategories.map((option) => {
          const active = category === option.value;
          const count =
            option.value === "All"
              ? services.length
              : services.filter((service) =>
                  service.categories.includes(option.value as ServiceCategory),
                ).length;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setCategory(option.value)}
              aria-pressed={active}
              className={cn(
                "touch-target rounded-full border px-3.5 py-2 font-mono text-[10.5px] uppercase tracking-[0.1em] transition-colors",
                active
                  ? "border-pine bg-pine text-bone"
                  : "border-ink/15 text-ink-soft hover:border-ink/40 hover:text-ink",
              )}
            >
              {option.label}
              <span
                className={cn(
                  "ml-1.5 tabular-nums",
                  active ? "text-bone/60" : "text-ink-mute",
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
        <p
          className="ml-auto font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute"
          aria-live="polite"
        >
          {filtered.length} services
        </p>
      </div>

      <SpotlightGrid tone="light" className="mt-8">
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((service, index) => (
            <SpotlightCard
              key={service.slug}
              tone="light"
              className={cn(
                "flex flex-col justify-between p-6 md:p-7",
                index === 0 && "md:col-span-2 md:min-h-[280px]",
                index === 3 && "xl:min-h-[320px]",
              )}
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="readout font-mono text-[10px] tracking-[0.12em] text-accent-text">
                    {String(
                      services.findIndex((item) => item.slug === service.slug) + 1,
                    ).padStart(2, "0")}
                  </span>
                  <div className="flex flex-wrap justify-end gap-1">
                    {service.categories.map((item) => (
                      <span
                        key={item}
                        className="border border-ink/12 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-ink-mute"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <h2
                  className={cn(
                    "mt-6 font-display font-medium leading-tight text-ink",
                    index === 0 ? "text-[1.75rem] md:text-[2.3rem]" : "text-[1.35rem]",
                  )}
                >
                  {service.name}
                </h2>
                <p className="mt-2.5 max-w-prose text-[13.5px] leading-relaxed text-ink-soft">
                  {service.summary}
                </p>
              </div>
              <div className="mt-6 flex items-end justify-between gap-3 border-t border-ink/10 pt-3.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                  {service.duration}
                </span>
                <Link
                  href={`/services/${service.slug}`}
                  className="link-draw inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.11em] text-ink"
                >
                  Details
                  <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </SpotlightGrid>

      <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute">
        Not sure where you fit? Book first available and we will route you to the right
        clinician.
      </p>
    </div>
  );
}
