"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { api, isApiError } from "@/lib/api";
import type { Doctor } from "@/lib/api/types";
import { doctorLanguages, doctorSpecialties } from "@/lib/data/doctors";
import { TiltCard } from "@/components/ui/TiltCard";
import { Portrait } from "@/components/ui/Portrait";
import { cn } from "@/lib/utils";

type Sort = "any" | "soonest" | "experience";

export function DoctorDirectory() {
  const [specialty, setSpecialty] = useState("");
  const [language, setLanguage] = useState("");
  const [accepting, setAccepting] = useState(false);
  const [sort, setSort] = useState<Sort>("any");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    api
      .getDoctors({
        specialty: specialty || undefined,
        language: language || undefined,
        acceptingNewPatients: accepting ? true : undefined,
      })
      .then((result) => {
        if (cancelled) return;
        const sorted = [...result];
        if (sort === "soonest")
          sorted.sort((a, b) => a.nextAvailable.localeCompare(b.nextAvailable));
        if (sort === "experience")
          sorted.sort((a, b) => b.yearsInPractice - a.yearsInPractice);
        setDoctors(sorted);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(
          isApiError(err)
            ? err.message
            : "We could not load the directory. Please refresh.",
        );
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [specialty, language, accepting, sort]);

  const reset = () => {
    setSpecialty("");
    setLanguage("");
    setAccepting(false);
    setSort("any");
  };

  return (
    <div className="shell py-10 md:py-14">
      <div className="border-y border-ink/10 py-4">
        <div className="grid gap-3 md:grid-cols-4">
          <label className="block">
            <span className="field-label">Specialty</span>
            <select
              className="field-input"
              value={specialty}
              onChange={(event) => setSpecialty(event.target.value)}
            >
              <option value="">All specialties</option>
              {doctorSpecialties.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">Language</span>
            <select
              className="field-input"
              value={language}
              onChange={(event) => setLanguage(event.target.value)}
            >
              <option value="">Any language</option>
              {doctorLanguages.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="field-label">Sort</span>
            <select
              className="field-input"
              value={sort}
              onChange={(event) => setSort(event.target.value as Sort)}
            >
              <option value="any">Directory order</option>
              <option value="soonest">Soonest opening</option>
              <option value="experience">Most experience</option>
            </select>
          </label>
          <div className="flex flex-col justify-end">
            <span className="field-label">Availability</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAccepting((value) => !value)}
                aria-pressed={accepting}
                className={cn(
                  "flex min-h-[48px] flex-1 items-center gap-2.5 border px-3.5 text-[12.5px] transition-colors",
                  accepting
                    ? "border-pine bg-pine text-bone"
                    : "border-ink/15 text-ink-soft hover:border-ink/40",
                )}
              >
                <span
                  className={cn(
                    "grid h-4 w-4 place-items-center border",
                    accepting ? "border-bone/60 bg-bone/20" : "border-ink/25",
                  )}
                >
                  {accepting ? (
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                  ) : null}
                </span>
                Accepting new patients
              </button>
            </div>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <p
            className="font-mono text-[9px] uppercase tracking-[0.11em] text-ink-mute"
            aria-live="polite"
          >
            {loading ? "Loading clinicians…" : `${doctors.length} of 5 clinicians`}
          </p>
          <button
            type="button"
            onClick={reset}
            className="font-mono text-[9px] uppercase tracking-[0.11em] text-ink-soft underline underline-offset-4 hover:text-accent-text"
          >
            Reset filters
          </button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-8 border border-[#A3341F]/25 bg-[#A3341F]/[0.05] p-5 text-[13px] text-[#8A2A17]"
        >
          {error}
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {loading
          ? Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-[420px] animate-pulse border border-ink/10 bg-panel/60"
              />
            ))
          : doctors.map((doctor) => (
              <TiltCard key={doctor.slug} intensity={5}>
                <article className="flex h-full flex-col border border-ink/12 bg-paper">
                  <Portrait
                    name={doctor.name}
                    initials={doctor.initials}
                    tint={doctor.tint}
                    className="aspect-[4/3] w-full"
                    caption={`${doctor.specialty} · ${doctor.yearsInPractice} yrs`}
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-[1.15rem] font-medium leading-tight text-ink">
                          {doctor.name}
                        </h2>
                        <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-mute">
                          {doctor.title} · {doctor.languages.join(" / ")}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "mt-1 h-1.5 w-1.5 shrink-0 rounded-full",
                          doctor.acceptingNewPatients ? "bg-open" : "bg-ink/25",
                        )}
                        aria-label={
                          doctor.acceptingNewPatients
                            ? "Accepting new patients"
                            : "Waitlist"
                        }
                      />
                    </div>
                    <p className="mt-3 text-[12.5px] leading-relaxed text-ink-soft">
                      {doctor.quote}
                    </p>
                    <div className="mt-auto flex items-end justify-between gap-3 border-t border-ink/10 pt-3.5">
                      <div>
                        <p className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-ink-mute">
                          Next opening
                        </p>
                        <p className="readout text-[11.5px] text-ink">
                          {doctor.nextAvailable}
                        </p>
                      </div>
                      <Link
                        href={`/doctors/${doctor.slug}`}
                        className="inline-flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-[0.11em] text-ink hover:text-accent-text"
                      >
                        Profile
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </article>
              </TiltCard>
            ))}
      </div>
    </div>
  );
}
