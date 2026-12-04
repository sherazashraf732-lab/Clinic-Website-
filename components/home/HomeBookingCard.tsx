"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Check, ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { api, isApiError } from "@/lib/api";
import type { TimeSlot } from "@/lib/api/types";
import { clinic } from "@/lib/data/clinic";
import { useBookingStore } from "@/lib/store/booking";
import { cn, isoDateInClinicTz } from "@/lib/utils";

interface DayOption {
  iso: string;
  weekday: string;
  day: string;
}

function buildDays(monthOffset: number): DayOption[] {
  const days: DayOption[] = [];
  const cursor = new Date();
  cursor.setDate(1);
  cursor.setMonth(cursor.getMonth() + monthOffset);
  // Start from today when looking at the current month.
  if (monthOffset === 0) cursor.setTime(new Date().getTime());
  let guard = 0;
  while (days.length < 5 && guard < 45) {
    guard += 1;
    const weekday = cursor.getDay();
    if (weekday !== 0 && weekday !== 6) {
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
      });
    }
    cursor.setDate(cursor.getDate() + 1);
    if (monthOffset > 0 && cursor.getMonth() !== new Date().getMonth() + monthOffset) break;
  }
  return days;
}

function monthLabel(monthOffset: number) {
  const date = new Date();
  date.setDate(15);
  date.setMonth(date.getMonth() + monthOffset);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: clinic.timeZone,
  }).format(date);
}

export function HomeBookingCard({ className }: { className?: string }) {
  const router = useRouter();
  const setDraft = useBookingStore((state) => state.setDraft);
  const [monthOffset, setMonthOffset] = useState(0);
  const days = useMemo(() => buildDays(monthOffset), [monthOffset]);
  const [date, setDate] = useState("");
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selected, setSelected] = useState<TimeSlot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    setDate(days[0]?.iso ?? "");
    setSelected(null);
  }, [days]);

  useEffect(() => {
    if (!date) return;
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .getAvailability("any", date)
      .then((result) => {
        if (!cancelled) setSlots(result.filter((slot) => slot.available).slice(0, 6));
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            isApiError(err)
              ? err.message
              : "We could not load open times. Please try again.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [date]);

  const confirm = () => {
    if (!selected) return;
    setConfirming(true);
    setDraft({
      reason: "New patient visit",
      patientStatus: "new",
      doctorId: "any",
      doctorName: "First available clinician",
      date: selected.date,
      time: selected.time,
      timeLabel: selected.label,
    });
    router.push("/book");
  };

  return (
    <div
      className={cn(
        "glass relative overflow-hidden rounded-2xl p-4 text-cream shadow-glass sm:p-5",
        className,
      )}
    >
      <div className="flex items-center gap-2.5">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-mint/15 text-mint">
          <CalendarDays className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-serif text-[1.35rem] leading-none text-cream">
            Book Your Appointment
          </h2>
          <p className="mt-1 text-[11px] text-cream/55">
            Choose a date and time for your visit
          </p>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-[13px] text-cream/90">
        <button
          type="button"
          onClick={() => setMonthOffset((value) => Math.max(0, value - 1))}
          disabled={monthOffset === 0}
          className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-cream/70 transition hover:border-mint hover:text-mint disabled:opacity-25"
          aria-label="Previous month"
        >
          <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
        <span className="font-medium">{monthLabel(monthOffset)}</span>
        <button
          type="button"
          onClick={() => setMonthOffset((value) => Math.min(1, value + 1))}
          disabled={monthOffset === 1}
          className="grid h-7 w-7 place-items-center rounded-full border border-white/10 text-cream/70 transition hover:border-mint hover:text-mint disabled:opacity-25"
          aria-label="Next month"
        >
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-5 gap-1.5" role="group" aria-label="Choose a day">
        {days.map((day) => {
          const active = day.iso === date;
          return (
            <button
              key={day.iso}
              type="button"
              aria-pressed={active}
              onClick={() => setDate(day.iso)}
              className={cn(
                "rounded-lg border px-1 py-2 text-center transition-colors duration-200",
                active
                  ? "border-mint bg-mint text-forest"
                  : "border-white/10 bg-white/[0.03] text-cream/75 hover:border-mint/50 hover:text-cream",
              )}
            >
              <span className="block text-[9.5px] uppercase tracking-[0.06em] opacity-70">
                {day.weekday}
              </span>
              <span className="block text-[13px] font-semibold">{day.day}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-3 min-h-[76px]" aria-live="polite">
        {loading ? (
          <div className="flex items-center gap-2 py-5 text-[12px] text-cream/60">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            Checking the schedule…
          </div>
        ) : error ? (
          <p className="py-4 text-[12px] text-cream/75">{error}</p>
        ) : slots.length === 0 ? (
          <p className="py-4 text-[12px] text-cream/65">
            Fully booked this day. Try another date, or call {clinic.phone}.
          </p>
        ) : (
          <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Choose a time">
            {slots.map((slot) => {
              const active = selected?.time === slot.time;
              return (
                <button
                  key={slot.time}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelected(slot)}
                  className={cn(
                    "rounded-lg border px-1 py-2.5 text-[11.5px] font-medium transition-colors duration-200",
                    active
                      ? "border-mint bg-mint text-forest"
                      : "border-white/10 bg-white/[0.03] text-cream/80 hover:border-mint/50 hover:text-cream",
                  )}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={confirm}
        disabled={!selected || confirming}
        className="group mt-3 flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-cream px-4 text-[12.5px] font-semibold text-forest transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-45"
      >
        {confirming ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <>
            Confirm Booking
            <ArrowRight
              className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1"
              aria-hidden="true"
            />
          </>
        )}
      </button>
      <p className="mt-2 text-center text-[9.5px] text-cream/40">
        Real availability · No card required
      </p>
    </div>
  );
}
