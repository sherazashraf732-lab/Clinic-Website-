"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

interface Result {
  id: string;
  name: string;
  dob: string;
  phone: string;
}

/** Search patients by name. Debounced, keyboard friendly, no PHI in the URL. */
export function PatientSearch() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Result[]>([]);
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setResults([]);
      return;
    }
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/patients/search?q=${encodeURIComponent(trimmed)}`, {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data = (await response.json()) as { patients: Result[] };
        setResults(data.patients);
        setOpen(true);
      } catch {
        // aborted or offline
      }
    }, 220);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [query]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div ref={box} className="relative w-full sm:w-64">
      <label htmlFor="patient-search" className="sr-only">
        Search patients by name
      </label>
      <Search
        className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-mute"
        aria-hidden="true"
      />
      <input
        id="patient-search"
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => results.length && setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === "Escape") setOpen(false);
        }}
        placeholder="Search patients"
        autoComplete="off"
        className="h-9 w-full border border-ink/15 bg-paper pl-8 pr-2 text-[13px] text-ink placeholder:text-ink-mute focus:border-accent focus:outline-none"
      />
      {open && results.length > 0 ? (
        <ul className="absolute left-0 right-0 top-full z-50 mt-1 max-h-80 overflow-auto border border-ink/15 bg-paper shadow-lift">
          {results.map((patient) => (
            <li key={patient.id} className="border-b border-ink/10 last:border-0">
              <Link
                href={`/dashboard/patients/${patient.id}`}
                onClick={() => setOpen(false)}
                className="block px-3 py-2 hover:bg-panel/60"
              >
                <span className="block text-[13px] text-ink">{patient.name}</span>
                <span className="readout block text-[10px] text-ink-mute">
                  DOB {patient.dob} · {patient.phone}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
