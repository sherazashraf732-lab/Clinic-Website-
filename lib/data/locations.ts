import type { Location } from "@/lib/api/types";

export const primaryLocation: Location = {
  id: "north-lamar",
  name: "Northfield Family Medicine — North Lamar",
  street: "4410 N Lamar Blvd, Suite 200",
  city: "Austin",
  state: "TX",
  zip: "78756",
  phone: "(512) 555-0142",
  parking:
    "Free garage parking on level 2, directly behind the building. Accessible spaces by the north elevator.",
  accessibility:
    "Step-free entrance on the north side, automatic doors, accessible restrooms, and a lift to the second floor. Service animals welcome.",
  transit:
    "CapMetro route 335 stops at Lamar and 45th, a three-minute walk. Bike racks are inside the garage on level 1.",
  hours: [
    "Monday — Friday: 7:30 AM – 6:00 PM",
    "Saturday: 8:00 AM – 1:00 PM",
    "Sunday: Closed",
    "Nurse line: 24 hours, every day",
  ],
  services: [
    "Primary care",
    "On-site lab",
    "X-ray and EKG",
    "Vaccinations",
    "Minor procedures",
    "Telehealth",
  ],
};

/** Abstract street geometry for the static map block (no external tiles). */
export const mapGeometry = {
  label: "North Lamar Blvd at 45th Street",
  streets: [
    { x1: 4, y1: 62, x2: 96, y2: 58, name: "N Lamar Blvd" },
    { x1: 18, y1: 10, x2: 22, y2: 92, name: "W 45th St" },
    { x1: 52, y1: 4, x2: 55, y2: 96, name: "Avenue F" },
    { x1: 4, y1: 26, x2: 96, y2: 22, name: "W 47th St" },
  ],
};
