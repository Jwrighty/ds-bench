export interface Project {
  name: string;
  owner: string;
  /** ISO date, yyyy-mm-dd. */
  updated: string;
}

export const projects: Project[] = [
  { name: "Atlas migration", owner: "Priya Raman", updated: "2026-12-18" },
  { name: "Billing revamp", owner: "Tom Okafor", updated: "2026-12-23" },
  { name: "Design tokens audit", owner: "Lena Fischer", updated: "2026-11-30" },
  { name: "Mobile onboarding", owner: "Marco Silva", updated: "2026-12-21" },
  { name: "Search relevance", owner: "Aiko Tanaka", updated: "2026-12-09" },
  { name: "Support portal", owner: "Sam Whitfield", updated: "2026-12-24" },
];
