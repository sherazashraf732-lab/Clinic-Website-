import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";
import { clinic } from "@/lib/data/clinic";

// Teach tailwind-merge our custom font-size tokens, otherwise it treats
// `text-display-xl` as a colour and drops it when `text-ink` is also present.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-xl",
            "display-l",
            "display-m",
            "heading",
            "subheading",
            "body-lg",
            "body",
            "small",
            "micro",
            "eyebrow",
            "quote",
            "mega",
          ],
        },
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://www.northfieldfamilymed.example";

export function absoluteUrl(path = "/") {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/* ------------------------------------------------------------------ */
/* Contact helpers                                                     */
/* ------------------------------------------------------------------ */

export function telHref(phone: string) {
  return `tel:+1${phone.replace(/\D/g, "")}`;
}

export function smsHref(phone: string) {
  return `sms:+1${phone.replace(/\D/g, "")}`;
}

export function fullAddress() {
  const { street, city, state, zip } = clinic.address;
  return `${street}, ${city}, ${state} ${zip}`;
}

export function directionsUrl() {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
    `${clinic.name}, ${fullAddress()}`,
  )}`;
}

export function mapSearchUrl() {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${clinic.name}, ${fullAddress()}`,
  )}`;
}

/* ------------------------------------------------------------------ */
/* Money + dates                                                       */
/* ------------------------------------------------------------------ */

export function formatMoney(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDateLong(input: string | Date) {
  const date = typeof input === "string" ? new Date(`${input}T12:00:00`) : input;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDateShort(input: string | Date) {
  const date = typeof input === "string" ? new Date(`${input}T12:00:00`) : input;
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

/** Convert minutes after midnight into "7:30 AM". */
export function minutesToLabel(minutes: number) {
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const suffix = h24 >= 12 ? "PM" : "AM";
  const h = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h}:${m.toString().padStart(2, "0")} ${suffix}`;
}

/** ISO date (yyyy-mm-dd) for a Date, in the clinic timezone. */
export function isoDateInClinicTz(date: Date) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: clinic.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

/* ------------------------------------------------------------------ */
/* Live open / closed status                                           */
/* ------------------------------------------------------------------ */

const WEEKDAY_INDEX: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export interface ClinicStatus {
  isOpen: boolean;
  /** e.g. "Open now · until 6:00 PM" */
  label: string;
  /** Short supporting line, e.g. "Saturday hours" */
  detail: string;
  weekdayIndex: number;
  minutes: number;
}

function zonedNow(date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: clinic.timeZone,
    weekday: "short",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "0";
  const weekday = get("weekday");
  const hour = Number(get("hour")) % 24;
  const minute = Number(get("minute"));
  return {
    weekdayIndex: WEEKDAY_INDEX[weekday] ?? 1,
    minutes: hour * 60 + minute,
  };
}

export function getClinicStatus(now: Date = new Date()): ClinicStatus {
  const { weekdayIndex, minutes } = zonedNow(now);
  const today = clinic.schedule[weekdayIndex as 0 | 1 | 2 | 3 | 4 | 5 | 6];
  const detail = weekdayIndex === 0 ? "Sunday · closed" : clinic.hoursLabel[weekdayIndex];

  if (today && minutes >= today.open && minutes < today.close) {
    return {
      isOpen: true,
      label: `Open now · until ${minutesToLabel(today.close)}`,
      detail,
      weekdayIndex,
      minutes,
    };
  }

  if (today && minutes < today.open) {
    return {
      isOpen: false,
      label: `Closed · opens ${minutesToLabel(today.open)}`,
      detail,
      weekdayIndex,
      minutes,
    };
  }

  for (let offset = 1; offset <= 7; offset += 1) {
    const index = (weekdayIndex + offset) % 7;
    const day = clinic.schedule[index as 0 | 1 | 2 | 3 | 4 | 5 | 6];
    if (day) {
      const dayName = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ][index];
      return {
        isOpen: false,
        label: "Closed · book online 24/7",
        detail: `Opens ${dayName} at ${minutesToLabel(day.open)}`,
        weekdayIndex,
        minutes,
      };
    }
  }

  return {
    isOpen: false,
    label: "Closed · book online 24/7",
    detail: "Nurse line open 24/7",
    weekdayIndex,
    minutes,
  };
}

/* ------------------------------------------------------------------ */
/* Calendar (.ics)                                                     */
/* ------------------------------------------------------------------ */

function toIcsStamp(date: Date) {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}

export function buildIcsFile({
  uid,
  title,
  description,
  location,
  start,
  durationMinutes,
}: {
  uid: string;
  title: string;
  description: string;
  location: string;
  start: Date;
  durationMinutes: number;
}) {
  const end = new Date(start.getTime() + durationMinutes * 60_000);
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Northfield Family Medicine//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toIcsStamp(new Date())}`,
    `DTSTART:${toIcsStamp(start)}`,
    `DTEND:${toIcsStamp(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description.replace(/\n/g, "\\n")}`,
    `LOCATION:${location}`,
    "BEGIN:VALARM",
    "TRIGGER:-PT2H",
    "ACTION:DISPLAY",
    "DESCRIPTION:Appointment reminder",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.join("\r\n");
}

export function downloadIcs(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

/* ------------------------------------------------------------------ */
/* Misc                                                                */
/* ------------------------------------------------------------------ */

export function readingTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(3, Math.round(words / 210));
}

export function initials(name: string) {
  return name
    .replace(/^(Dr\.|Priya)\s*/i, "")
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function pad2(value: number) {
  return value.toString().padStart(2, "0");
}
