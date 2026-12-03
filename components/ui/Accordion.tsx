"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface AccordionItem {
  id: string;
  question: string;
  answer: string;
}

export function Accordion({
  items,
  defaultOpenId,
  tone = "light",
  className,
}: {
  items: AccordionItem[];
  defaultOpenId?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId ?? null);
  const baseId = useId();

  return (
    <div
      className={cn(
        "divide-y",
        tone === "dark" ? "divide-bone/15" : "divide-ink/10",
        className,
      )}
    >
      {items.map((item) => {
        const open = openId === item.id;
        const buttonId = `${baseId}-${item.id}-button`;
        const panelId = `${baseId}-${item.id}-panel`;
        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : item.id)}
                className={cn(
                  "group flex w-full items-start justify-between gap-6 py-5 text-left transition-colors",
                  tone === "dark"
                    ? "text-bone hover:text-accent-soft"
                    : "text-ink hover:text-accent-text",
                )}
              >
                <span className="font-display text-[1.0625rem] font-medium leading-snug md:text-[1.15rem]">
                  {item.question}
                </span>
                <span
                  className={cn(
                    "mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border transition-transform duration-500",
                    tone === "dark" ? "border-bone/25" : "border-ink/20",
                    open && "rotate-45 border-accent text-accent-text",
                  )}
                  aria-hidden="true"
                >
                  <Plus className="h-3.5 w-3.5" />
                </span>
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className="grid transition-[grid-template-rows] duration-500 ease-out"
              style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
            >
              <div className="overflow-hidden">
                <p
                  className={cn(
                    "max-w-prose pb-6 pr-10 text-body",
                    tone === "dark" ? "text-bone/70" : "text-ink-soft",
                  )}
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
