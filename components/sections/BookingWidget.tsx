"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Phone,
  RefreshCw,
  UserRound,
} from "lucide-react";
import { api, isApiError } from "@/lib/api";
import type { TimeSlot } from "@/lib/api/types";
import { bookingReasons } from "@/lib/schemas";
import { doctors } from "@/lib/data/doctors";
import { clinic } from "@/lib/data/clinic";
import { useBookingStore } from "@/lib/store/booking";
import { cn, isoDateInClinicTz, telHref } from "@/lib/utils";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Reveal } from "@/components/motion/Reveal";
import { FormError } from "@/components/forms/FormFeedback";

interface DayOption {
  iso: string;
  weekday: string;
  day: string;
  month: string;
}

function upcomingDays(count: number): DayOption[] {
  const days: DayOption[] = [];
  const cursor = new Date();
  let guard = 0;
  while (days.length < count && guard < 30) {
    guard += 1;
    if (cursor.getDay() !== 0) {
      days.push({
        iso: isoDateInClinicTz(cursor),
        weekday: new Intl.DateTimeFormat("en-US", {
          weekday: "short",
          timeZone: clinic.timeZone,
        }).format(cursor),
        day: new Intl.DateTimeFormat("en-US", {
          day: "numeric",
          timeZone: clinic.timeZone,
        }).format(cursor),
        month: new Intl.DateTimeFormat("en-US", {
          month: "short",
          timeZone: clinic.timeZone,
        }).format(cursor),
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
}

/**
 * Home page booking widget. Shares its state with /book through the Zustand
 * store so a held slot carries straight into the full flow.
 */
export function BookingWidget() {
  const router = useRouter();
  const setDraft = useBookingStore((state) => state.setDraft);
  const existingDraft = useBookingStore((state) => state.draft);

  const [days, setDays] = useState<DayOption[]>([]);
  const [reason, setReason] = useState<string>(bookingReasons[0]);
  const [doctorId, setDoctorId] = useState("any");
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [selected, setSelected] = useState<TimeSlot | null>(null);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    const options = upcomingDays(6);
    setDays(options);
    setDate(
      existingDraft.date && options.some((day) => day.iso === existingDraft.date)
        ? existingDraft.date
        : (options[0]?.iso ?? ""),
    );
    if (existingDraft.reason) setReason(existingDraft.reason);
    if (existingDraft.doctorId) setDoctorId(existingDraft.doctorId);
    // Only on mount: subsequent draft changes come from this widget.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    setSelected(null);
    api
      .getAvailability(doctorId, date)
      .then((result) => {
        if (cancelled) return;
        setSlots(result.filter((slot) => slot.available));
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          isApiError(err)
            ? err.message
            : "We could not load open times. Please try again.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date, doctorId, reloadKey]);

  const visibleSlots = showAll ? slots : slots.slice(0, 8);
  const selectedDoctor = doctors.find((doctor) => doctor.slug === doctorId);

  const holdTime = () => {
    if (!selected) return;
    setDraft({
      reason,
      patientStatus: "new",
      doctorId,
      doctorName: selectedDoctor?.name ?? "First available clinician",
      date: selected.date,
      time: selected.time,
      timeLabel: selected.label,
    });
    router.push("/book");
  };

  return (
    <section
      id="open-times"
      className="scroll-mt-28 border-b border-ink/10 bg-bone py-section"
      aria-labelledby="booking-widget-heading"
    >
      <div className="shell grid gap-10 lg:grid-cols-[0.8fr_1.15fr] lg:gap-16">
        <Reveal className="lg:pt-2">
          <p className="eyebrow mb-4 flex items-center gap-3">
            <span className="h-px w-8 bg-ink/30" aria-hidden="true" />
            Open times
          </p>
          <h2
            id="booking-widget-heading"
            className="text-display-m font-semibold text-ink"
          >
            Hold a time now.
            <br />
            Finish in a minute.
          </h2>
          <p className="mt-5 max-w-sm text-body text-ink-soft">
            Real slots, held while you enter your details. New patients can book without
            calling first — first visits are forty minutes.
          </p>
          <div className="mt-7 space-y-3 border-t border-ink/10 pt-6">
            <a
              href={telHref(clinic.phone)}
              className="link-draw inline-flex items-center gap-2 text-[13.5px] font-medium text-ink"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Prefer the phone? {clinic.phone}
            </a>
            <p className="max-w-xs text-[12px] leading-snug text-ink-mute">
              Same-day slots open online at 7:00 AM. If the schedule looks full, call — we
              keep a small buffer for triage.
            </p>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="border border-ink/15 bg-paper p-5 shadow-soft sm:p-7">
            <div className="flex items-center justify-between border-b border-ink/10 pb-4">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-ink-mute">
                  Step 1 of 2
                </p>
                <p className="mt-1 font-display text-lg font-medium text-ink">
                  Find a time
                </p>
              </div>
              <span className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.11em] text-open">
                <span
                  className="h-1.5 w-1.5 animate-pulse-dot rounded-full bg-open"
                  aria-hidden="true"
                />
                Live schedule
              </span>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="field-label">Reason for visit</span>
                <select
                  className="field-input appearance-none"
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230F1A17' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 12px center",
                    backgroundSize: "14px",
                  }}
                >
                  {bookingReasons.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>

              <label className="block">
                <span className="field-label">Clinician</span>
                <select
                  className="field-input appearance-none"
                  value={doctorId}
                  onChange={(event) => setDoctorId(event.target.value)}
                  style={{
                    backgroundImage:
                      "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%230F1A17' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 12px center",
                    backgroundSize: "14px",
                  }}
                >
                  <option value="any">First available</option>
                  {doctors
                    .filter((doctor) => doctor.acceptingNewPatients)
                    .map((doctor) => (
                      <option key={doctor.slug} value={doctor.slug}>
                        {doctor.name}
                      </option>
                    ))}
                </select>
              </label>
            </div>

            <div className="mt-5">
              <p className="field-label flex items-center gap-1.5">
                <CalendarDays className="h-3 w-3" aria-hidden="true" />
                Choose a day
              </p>
              <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {days.length === 0
                  ? Array.from({ length: 5 }).map((_, index) => (
                      <div
                        key={index}
                        className="h-[68px] w-[74px] shrink-0 animate-pulse rounded-sm bg-panel"
                      />
                    ))
                  : days.map((day) => (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => setDate(day.iso)}
                        aria-pressed={date === day.iso}
                        className={cn(
                          "flex h-[68px] w-[74px] shrink-0 flex-col items-center justify-center rounded-sm border transition-colors",
                          date === day.iso
                            ? "border-pine bg-pine text-bone"
                            : "border-ink/15 text-ink hover:border-ink/40",
                        )}
                      >
                        <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] opacity-70">
                          {day.weekday}
                        </span>
                        <span className="readout text-lg leading-tight">{day.day}</span>
                        <span className="font-mono text-[8px] uppercase tracking-[0.1em] opacity-60">
                          {day.month}
                        </span>
                      </button>
                    ))}
              </div>
            </div>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <p className="field-label mb-0 flex items-center gap-1.5">
                  <UserRound className="h-3 w-3" aria-hidden="true" />
                  Open times
                </p>
                {!loading && !error ? (
                  <p
                    className="font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute"
                    aria-live="polite"
                  >
                    {slots.length} available
                  </p>
                ) : null}
              </div>

              {loading ? (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-hidden="true">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="h-11 animate-pulse rounded-sm bg-panel" />
                  ))}
                </div>
              ) : error ? (
                <FormError
                  message={error}
                  onRetry={() => setReloadKey((key) => key + 1)}
                />
              ) : slots.length === 0 ? (
                <div className="border border-dashed border-ink/20 p-5 text-center">
                  <p className="text-[13px] text-ink-soft">
                    No open times on this day. Try another day, or call{" "}
                    <a
                      href={telHref(clinic.phone)}
                      className="underline underline-offset-2"
                    >
                      {clinic.phone}
                    </a>
                    .
                  </p>
                  <button
                    type="button"
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="mt-3 inline-flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink"
                  >
                    <RefreshCw className="h-3 w-3" aria-hidden="true" /> Refresh
                  </button>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {visibleSlots.map((slot) => {
                      const isSelected = selected?.id === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelected(slot)}
                          aria-pressed={isSelected}
                          className={cn(
                            "flex min-h-[44px] items-center justify-center gap-1.5 rounded-sm border font-mono text-[11px] tabular-nums transition-colors",
                            isSelected
                              ? "border-accent bg-accent text-bone"
                              : "border-ink/15 text-ink hover:border-accent hover:text-accent-text",
                          )}
                        >
                          {isSelected ? (
                            <Check className="h-3 w-3" aria-hidden="true" />
                          ) : null}
                          {slot.label.replace(" ", "")}
                        </button>
                      );
                    })}
                  </div>
                  {slots.length > 8 ? (
                    <button
                      type="button"
                      onClick={() => setShowAll((value) => !value)}
                      className="mt-2 flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink-soft underline underline-offset-4 hover:text-accent-text"
                    >
                      {showAll ? "Show fewer" : `Show ${slots.length - 8} more`}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </button>
                  ) : null}
                </>
              )}
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-ink/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="max-w-[30ch] text-[11.5px] leading-snug text-ink-mute">
                {selected
                  ? `${new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric" }).format(new Date(`${selected.date}T12:00:00`))} at ${selected.label}`
                  : "Choose a time to continue. Nothing is charged now."}
              </p>
              <MagneticButton
                onClick={holdTime}
                disabled={!selected}
                size="md"
                className="shrink-0"
              >
                Hold this time
              </MagneticButton>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
