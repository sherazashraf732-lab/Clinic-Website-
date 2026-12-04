import { DashHeader, Panel } from "@/components/dashboard/ui";
import { getDb } from "@/lib/db/mock-store";
import { requireRole } from "@/lib/auth/server";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { clinic } from "@/lib/db/repo";
import { updateClinicAction, updateStaffRoleAction } from "../../actions";

export const metadata = { title: "Settings" };

export default function SettingsPage({
  searchParams,
}: {
  searchParams: { denied?: string; invalid?: string };
}) {
  requireRole(["owner"]);
  const db = getDb();
  const clinicRow = clinic();

  return (
    <div>
      <DashHeader
        eyebrow="Owner only"
        title="Clinic settings"
        description="Clinic identity, hours and staff roles. Changing a role changes both what the rail shows and what row-level security allows."
      />

      {searchParams.denied ? (
        <p role="alert" className="mb-3 border border-[#972c18]/30 bg-[#fdf5f3] px-3 py-2 text-[12px] text-[#972c18]">
          Only the owner can change clinic settings.
        </p>
      ) : null}
      {searchParams.invalid ? (
        <p role="alert" className="mb-3 border border-accent/40 bg-accent/[0.06] px-3 py-2 text-[12px] text-accent-text">
          Name and phone are required.
        </p>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Clinic">
          <form action={updateClinicAction} className="space-y-2.5">
            <div>
              <label htmlFor="name" className="dash-label block">
                Name
              </label>
              <input id="name" name="name" defaultValue={clinicRow.name} required className="field-input mt-1 text-[13px]" />
            </div>
            <div>
              <label htmlFor="phone" className="dash-label block">
                Main phone
              </label>
              <input id="phone" name="phone" defaultValue={clinicRow.phone} required className="field-input mt-1 text-[13px]" />
            </div>
            <div>
              <label htmlFor="timezone" className="dash-label block">
                Time zone
              </label>
              <input
                id="timezone"
                value={clinicRow.timezone}
                readOnly
                className="field-input mt-1 bg-panel/40 text-[13px]"
              />
              <p className="mt-1 text-[10.5px] text-ink-mute">
                Agents, quiet hours and reminders all use this zone. Change it in the database
                record, not per browser.
              </p>
            </div>
            <button className="min-h-[40px] bg-pine px-4 font-mono text-[10px] uppercase tracking-[0.1em] text-bone hover:bg-pine-deep">
              Save clinic
            </button>
          </form>
        </Panel>

        <Panel title="Hours">
          <div className="overflow-x-auto">
          <table className="dash-table">
            <thead>
              <tr>
                <th>Day</th>
                <th>Open</th>
                <th>Close</th>
              </tr>
            </thead>
            <tbody>
              {["mon_fri", "sat", "sun"].map((day) => {
                const hours = clinicRow.hours[day];
                return (
                  <tr key={day}>
                    <td className="text-[12px] capitalize text-ink-soft">{day.replace("_", " – ")}</td>
                    <td className="readout text-[11.5px]">{hours?.open ?? "closed"}</td>
                    <td className="readout text-[11.5px]">{hours?.close ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-ink-mute">
            Scheduling and quiet hours read the same records. Per-clinician schedules live in{" "}
            <code className="readout">schedules</code>; the agent schedule is in{" "}
            <code className="readout">agents.schedule_cron</code>.
          </p>
        </Panel>
      </div>

      <Panel title="Staff and roles" className="mt-4">
        <div className="relative overflow-x-auto">
        <table className="dash-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Change</th>
            </tr>
          </thead>
          <tbody>
            {db.profiles.map((person) => (
              <tr key={person.id}>
                <td className="text-[12.5px] text-ink">{person.full_name}</td>
                <td className="readout text-[11px] text-ink-mute">{person.email}</td>
                <td className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-mute">
                  {ROLE_LABELS[person.role]}
                </td>
                <td>
                  <form action={updateStaffRoleAction} className="flex items-center gap-1.5">
                    <input type="hidden" name="profileId" value={person.id} />
                    <label htmlFor={`role-${person.id}`} className="sr-only">
                      Role for {person.full_name}
                    </label>
                    <select
                      id={`role-${person.id}`}
                      name="role"
                      defaultValue={person.role}
                      className="h-8 border border-ink/15 bg-paper px-1.5 text-[11.5px]"
                    >
                      {Object.entries(ROLE_LABELS).map(([value, label]) => (
                        <option key={value} value={value}>
                          {label}
                        </option>
                      ))}
                    </select>
                    <button className="h-8 border border-ink/20 px-2 font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft hover:border-ink/60">
                      Save
                    </button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
        <p className="mt-2 text-[10.5px] text-ink-mute">
          Front desk cannot open revenue. Billing cannot open journeys. Only clinicians edit
          routing rules; only owners change agent settings and staff.
        </p>
      </Panel>

      <Panel title="Demo controls" className="mt-4">
        <p className="text-[12px] leading-relaxed text-ink-soft">
          Reset lives in the top bar (owner only) and wipes then reseeds the demo clinic in well
          under 20 seconds. Time travel advances the simulated clock and runs every agent, so a
          seven-minute demo can show a week of work.
        </p>
        <p className="mt-2 text-[11px] text-ink-mute">
          With <code className="readout">NODE_ENV=production</code> the app refuses to start in demo
          mode unless <code className="readout">ALLOW_DEMO_IN_PROD=true</code>.
        </p>
      </Panel>
    </div>
  );
}
