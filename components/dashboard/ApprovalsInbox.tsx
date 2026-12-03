"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CornerDownLeft, Pencil, X } from "lucide-react";
import { decideApprovalAction, bulkApproveAction } from "@/app/(dashboard)/actions";
import { SeverityBadge } from "./ui";
import type { Severity } from "@/lib/db/types";

export interface ApprovalItem {
  id: string;
  agentKey: string;
  actionType: string;
  summary: string;
  preview: string;
  draft: string;
  severity: Severity;
  patientName: string;
  kind: string;
}

/**
 * The approvals inbox. Every item shows why it exists (the finding) and exactly
 * what will happen. Shortcuts: J/K move, A approve, E edit, R reject.
 */
export function ApprovalsInbox({ items }: { items: ApprovalItem[] }) {
  const [active, setActive] = useState(0);
  const [editing, setEditing] = useState<string | null>(null);
  const [note, setNote] = useState<Record<string, string>>({});
  const forms = useRef<Record<string, HTMLFormElement | null>>({});
  const rows = useRef<Record<string, HTMLLIElement | null>>({});
  const editRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      if (items.length === 0) return;
      const current = items[active];
      if (!current) return;
      if (event.key === "j" || event.key === "ArrowDown") {
        event.preventDefault();
        const next = Math.min(items.length - 1, active + 1);
        setActive(next);
        rows.current[items[next].id]?.scrollIntoView({ block: "nearest" });
      } else if (event.key === "k" || event.key === "ArrowUp") {
        event.preventDefault();
        const next = Math.max(0, active - 1);
        setActive(next);
        rows.current[items[next].id]?.scrollIntoView({ block: "nearest" });
      } else if (event.key.toLowerCase() === "a") {
        event.preventDefault();
        forms.current[current.id]?.requestSubmit();
      } else if (event.key.toLowerCase() === "e") {
        event.preventDefault();
        setEditing(current.id);
        requestAnimationFrame(() => editRef.current?.focus());
      } else if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        const form = forms.current[current.id];
        const input = form?.querySelector<HTMLInputElement>('input[name="decision"]');
        if (form && input) {
          input.value = "rejected";
          form.requestSubmit();
        }
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, items]);

  if (items.length === 0) return null;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 border border-ink/10 bg-paper px-3 py-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-mute">
          Shortcuts <span className="key-hint">J</span> <span className="key-hint">K</span> move ·{" "}
          <span className="key-hint">A</span> approve · <span className="key-hint">E</span> edit ·{" "}
          <span className="key-hint">R</span> reject
        </p>
        <form action={bulkApproveAction}>
          {items
            .filter((item) => item.actionType === "send_message")
            .map((item) => (
              <input key={item.id} type="hidden" name="ids" value={item.id} />
            ))}
          <button
            type="submit"
            className="inline-flex min-h-[30px] items-center gap-1 border border-ink/20 px-2 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink/50 hover:text-ink"
          >
            <Check className="h-3 w-3" aria-hidden="true" /> Approve all template reminders
          </button>
        </form>
      </div>

      <ul className="space-y-2.5">
        {items.map((item, index) => (
          <li
            key={item.id}
            ref={(node) => {
              rows.current[item.id] = node;
            }}
            onMouseEnter={() => setActive(index)}
            className={`dash-panel border-l-2 p-3.5 transition-colors ${
              index === active ? "border-l-accent bg-white" : "border-l-transparent"
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <SeverityBadge severity={item.severity} />
              <span className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-ink-mute">
                {item.agentKey} · {item.kind.replaceAll("_", " ")}
              </span>
              <span className="ml-auto text-[11px] text-ink-mute">{item.patientName}</span>
            </div>

            <p className="mt-1.5 text-[13px] leading-snug text-ink">{item.summary}</p>

            <div className="mt-2.5 border border-ink/10 bg-bone/60 p-2.5">
              <p className="dash-label">Exactly what will happen</p>
              <p className="mt-1 whitespace-pre-wrap text-[12.5px] leading-relaxed text-ink-soft">
                {item.preview}
              </p>
            </div>

            <form
              ref={(node) => {
                forms.current[item.id] = node;
              }}
              action={decideApprovalAction}
              className="mt-2.5 flex flex-wrap items-center gap-2"
            >
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="decision" value="approved" />
              <input
                type="text"
                name="note"
                value={note[item.id] ?? ""}
                onChange={(event) =>
                  setNote((previous) => ({ ...previous, [item.id]: event.target.value }))
                }
                placeholder="Decision note (optional)"
                aria-label="Decision note"
                className="h-8 min-w-[160px] flex-1 border border-ink/15 bg-paper px-2 text-[12px] focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-[32px] items-center gap-1 bg-pine px-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-bone hover:bg-pine-deep"
              >
                <Check className="h-3 w-3" aria-hidden="true" /> Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  const form = forms.current[item.id];
                  const input = form?.querySelector<HTMLInputElement>('input[name="decision"]');
                  if (form && input) {
                    input.value = "rejected";
                    form.requestSubmit();
                  }
                }}
                className="inline-flex min-h-[32px] items-center gap-1 border border-ink/20 px-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-[#972c18]/40 hover:text-[#972c18]"
              >
                <X className="h-3 w-3" aria-hidden="true" /> Reject
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(item.id);
                  requestAnimationFrame(() => editRef.current?.focus());
                }}
                className="inline-flex min-h-[32px] items-center gap-1 border border-ink/20 px-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-ink-soft hover:border-ink/50"
              >
                <Pencil className="h-3 w-3" aria-hidden="true" /> Edit
              </button>
            </form>

            {editing === item.id ? (
              <form action={decideApprovalAction} className="mt-2.5 border border-accent/40 bg-accent/[0.04] p-2.5">
                <input type="hidden" name="id" value={item.id} />
                <input type="hidden" name="decision" value="edited" />
                <label htmlFor={`edit-${item.id}`} className="dash-label">
                  Edit before approving
                </label>
                <textarea
                  ref={editRef}
                  id={`edit-${item.id}`}
                  name="editedPreview"
                  defaultValue={item.draft}
                  rows={5}
                  className="field-input mt-1 font-mono text-[12px]"
                  required
                />
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="submit"
                    className="inline-flex min-h-[32px] items-center gap-1 bg-accent px-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-bone hover:bg-[#a75f14]"
                  >
                    <CornerDownLeft className="h-3 w-3" aria-hidden="true" /> Save & approve
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="text-[11px] text-ink-mute hover:text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
