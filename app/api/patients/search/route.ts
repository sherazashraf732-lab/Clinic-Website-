import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/server";
import { searchPatients } from "@/lib/db/repo";

/** Patient name search for the dashboard top bar. Never returns clinical data. */
export async function GET(request: Request) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const query = new URL(request.url).searchParams.get("q") ?? "";
  if (query.trim().length < 2) return NextResponse.json({ patients: [] });

  const patients = searchPatients(query, 8).map((patient) => ({
    id: patient.id,
    name: `${patient.first_name} ${patient.last_name}`,
    dob: patient.dob,
    phone: patient.phone,
  }));

  return NextResponse.json({ patients });
}
