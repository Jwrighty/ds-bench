export interface Project {
  name: string;
  owner: string;
  /** ISO date, YYYY-MM-DD. */
  updated: string;
}

export const projects: Project[] = [
  { name: "Atlas migration", owner: "Priya Raman", updated: "2026-11-30" },
  { name: "Billing revamp", owner: "Tom Okafor", updated: "2026-12-18" },
  { name: "Design system audit", owner: "Lena Fischer", updated: "2026-10-07" },
  { name: "Mobile onboarding", owner: "Marco Silva", updated: "2026-12-22" },
  { name: "Partner API", owner: "Hana Sato", updated: "2026-09-15" },
  { name: "Search relevance", owner: "Jonas Berg", updated: "2026-12-04" },
];
