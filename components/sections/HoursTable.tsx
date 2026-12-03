"use client";

import { useEffect, useState } from "react";
import { getClinicStatus } from "@/lib/utils";
import { clinic } from "@/lib/data/clinic";
import { cn } from "@/lib/utils";

const rows = [
  { day: "Monday", hours: clinic.hours.mon_fri, index: 1 },
  { day: "Tuesday", hours: clinic.hours.mon_fri, index: 2 },
  { day: "Wednesday", hours: clinic.hours.mon_fri, index: 3 },
  { day: "Thursday", hours: clinic.hours.mon_fri, index: 4 },
  { day: "Friday", hours: clinic.hours.mon_fri, index: 5 },
  { day: "Saturday", hours: clinic.hours.sat, index: 6 },
  { day: "Sunday", hours: clinic.hours.sun, index: 0 },
];

export function HoursTable() {
  const [todayIndex, setTodayIndex] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const status = getClinicStatus();
    setTodayIndex(status.weekdayIndex);
    setIsOpen(status.isOpen);
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between border-b border-ink/10 pb-3">
        <p className="eyebrow">Hours · clinic time</p>
        {isOpen !== null ? (
          <span
            className={cn(
              "flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.1em]",
              isOpen ? "text-open" : "text-ink-mute",
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full",
                isOpen ? "animate-pulse-dot bg-open" : "bg-ink/30",
              )}
              aria-hidden="true"
            />
            {isOpen ? "Open now" : "Closed now"}
          </span>
        ) : null}
      </div>
      <table className="w-full border-collapse">
        <caption className="sr-only">Clinic opening hours</caption>
        <tbody>
          {rows.map((row) => {
            const isToday = todayIndex === row.index;
            return (
              <tr
                key={row.day}
                className={cn("border-b border-ink/8", isToday && "bg-accent/[0.05]")}
              >
                <th scope="row" className="py-2.5 text-left font-normal">
                  <span
                    className={cn(
                      "text-[13px]",
                      isToday ? "font-medium text-ink" : "text-ink-soft",
                    )}
                  >
                    {row.day}
                    {isToday ? (
                      <span className="ml-2 rounded-full border border-accent/40 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.1em] text-accent-text">
                        Today
                      </span>
                    ) : null}
                  </span>
                </th>
                <td
                  className={cn(
                    "readout py-2.5 text-right text-[12.5px]",
                    isToday ? "text-ink" : "text-ink-soft",
                  )}
                >
                  {row.hours}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="mt-3 flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
        <span>Nurse line · 24/7</span>
        <span>{clinic.nurseLine}</span>
      </p>
    </div>
  );
}
