import Link from "next/link";
import { DashHeader, Empty, Panel } from "@/components/dashboard/ui";
import { getDb } from "@/lib/db/mock-store";
import { requireSession } from "@/lib/auth/server";
import type { Patient } from "@/lib/db/types";

export const metadata = { title: "Patients" };

export default function PatientsPage({
  searchParams,
}: {
  searchParams: { q?: string; page?: string };
}) {
  requireSession();
  const db = getDb();
  const query = (searchParams.q ?? "").trim().toLowerCase();
  const page = Math.max(1, Number(searchParams.page ?? "1"));
  const perPage = 25;

  const filtered = db.patients
    .filter((patient) =>
      query
        ? `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(query) ||
          patient.phone.includes(query)
        : true,
    )
    .sort((a, b) => a.last_name.localeCompare(b.last_name) || a.first_name.localeCompare(b.first_name));

  const pageRows = filtered.slice((page - 1) * perPage, page * perPage);
  const pages = Math.max(1, Math.ceil(filtered.length / perPage));

  function lastVisit(patient: Patient): string {
    const appointments = db.appointments
      .filter((a) => a.patient_id === patient.id && new Date(a.starts_at) < new Date())
      .sort((a, b) => b.starts_at.localeCompare(a.starts_at));
    return appointments[0]?.starts_at ?? "";
  }

  return (
    <div>
      <DashHeader
        eyebrow={`${db.patients.length} demo patients`}
        title="Patients"
        description="Names, contact details and open loops. Every record is fake: @example.com emails and 555 numbers."
      />

      <form action="/dashboard/patients" className="mb-4 flex flex-wrap gap-2">
        <label htmlFor="q" className="sr-only">
          Search by name or phone
        </label>
        <input
          id="q"
          name="q"
          defaultValue={searchParams.q ?? ""}
          placeholder="Name or phone"
          className="h-9 w-full max-w-xs border border-ink/15 bg-paper px-2.5 text-[13px] focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          className="h-9 border border-ink/20 px-3 font-mono text-[10px] uppercase tracking-[0.1em] text-ink-soft hover:border-ink/50 hover:text-ink"
        >
          Search
        </button>
        {searchParams.q ? (
          <Link href="/dashboard/patients" className="px-2 py-2.5 text-[11px] text-ink-mute hover:text-ink">
            Clear
          </Link>
        ) : null}
      </form>

      <Panel>
        {pageRows.length === 0 ? (
          <Empty>No patients match “{searchParams.q}”.</Empty>
        ) : (
          <div className="overflow-x-auto">
            <table className="dash-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>DOB</th>
                  <th>Phone</th>
                  <th>Language</th>
                  <th>Carrier</th>
                  <th>Last visit</th>
                  <th>Open loops</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((patient) => {
                  const loops = db.agent_findings.filter(
                    (f) => f.patient_id === patient.id && f.status === "open",
                  ).length;
                  return (
                    <tr key={patient.id}>
                      <td>
                        <Link
                          href={`/dashboard/patients/${patient.id}`}
                          className="text-ink hover:text-accent-text"
                        >
                          {patient.first_name} {patient.last_name}
                        </Link>
                      </td>
                      <td className="readout text-[12px] text-ink-mute">{patient.dob}</td>
                      <td className="readout text-[12px] text-ink-mute">{patient.phone}</td>
                      <td className="text-[12px] text-ink-mute">
                        {patient.preferred_language === "es" ? "Spanish" : "English"}
                      </td>
                      <td className="text-[12px] text-ink-mute">{patient.insurance_carrier || "—"}</td>
                      <td className="readout text-[11px] text-ink-mute">
                        {lastVisit(patient) ? lastVisit(patient).slice(0, 10) : "—"}
                      </td>
                      <td>
                        {loops > 0 ? (
                          <span className="readout rounded-sm border border-accent/40 bg-accent/[0.07] px-1.5 py-0.5 text-[10px] text-accent-text">
                            {loops}
                          </span>
                        ) : (
                          <span className="text-[11px] text-ink-mute">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      {pages > 1 ? (
        <nav className="mt-3 flex items-center justify-between" aria-label="Patient pages">
          <Link
            href={`/dashboard/patients?q=${encodeURIComponent(searchParams.q ?? "")}&page=${Math.max(1, page - 1)}`}
            aria-disabled={page === 1}
            className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
              page === 1 ? "pointer-events-none text-ink/30" : "text-ink-soft hover:text-ink"
            }`}
          >
            ← Previous
          </Link>
          <span className="readout text-[11px] text-ink-mute">
            {page} / {pages}
          </span>
          <Link
            href={`/dashboard/patients?q=${encodeURIComponent(searchParams.q ?? "")}&page=${Math.min(pages, page + 1)}`}
            aria-disabled={page === pages}
            className={`font-mono text-[10px] uppercase tracking-[0.1em] ${
              page === pages ? "pointer-events-none text-ink/30" : "text-ink-soft hover:text-ink"
            }`}
          >
            Next →
          </Link>
        </nav>
      ) : null}
    </div>
  );
}
