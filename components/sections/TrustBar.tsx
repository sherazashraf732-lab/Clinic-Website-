import { Star } from "lucide-react";
import { clinic } from "@/lib/data/clinic";
import { Reveal } from "@/components/motion/Reveal";

const items = [
  {
    label: "Patient rating",
    value: `${clinic.rating.value} / 5`,
    detail: `${clinic.rating.count.toLocaleString()} reviews`,
  },
  {
    label: "In North Austin",
    value: `${new Date().getFullYear() - clinic.founded} years`,
    detail: `Since ${clinic.founded}`,
  },
  {
    label: "Plans accepted",
    value: "40+",
    detail: "Commercial · Medicare · Marketplace",
  },
  { label: "Lobby wait", value: "9 min", detail: "92% seen under 15" },
];

export function TrustBar() {
  return (
    <section aria-label="Practice facts" className="border-b border-ink/10 bg-paper">
      <Reveal className="shell">
        <dl className="grid grid-cols-2 divide-ink/10 lg:grid-cols-4 lg:divide-x">
          {items.map((item, index) => (
            <div
              key={item.label}
              className={`flex flex-col gap-1 py-6 lg:px-7 ${
                index < 2 ? "border-b border-ink/10 lg:border-b-0" : ""
              } ${index % 2 === 1 ? "border-l border-ink/10 pl-5 lg:border-l-0 lg:pl-7" : "pr-5"}`}
            >
              <dt className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-mute">
                {index === 0 ? (
                  <Star className="h-3 w-3 fill-accent text-accent" aria-hidden="true" />
                ) : null}
                {item.label}
              </dt>
              <dd className="readout text-[1.35rem] font-medium leading-tight text-ink">
                {item.value}
              </dd>
              <dd className="text-[11.5px] leading-snug text-ink-mute">{item.detail}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
