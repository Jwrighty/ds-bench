export interface Project {
  name: string;
  owner: string;
  /** ISO date, YYYY-MM-DD. */
  updated: string;
}

export const projects: Project[] = [
  { name: "Atlas migration", owner: "Priya Raman", updated: "2026-11-30" },
  { name: "Billing revamp", owner: "Tom Okafor", updated: "2026-12-18" },
  { name: "Customer portal", owner: "Lena Fischer", updated: "2026-10-07" },
  { name: "Design audit", owner: "Marco Silva", updated: "2026-12-22" },
  { name: "Onboarding flow", owner: "Aiko Tanaka", updated: "2026-09-15" },
  { name: "Search indexing", owner: "Sam Whitfield", updated: "2026-12-03" },
];
