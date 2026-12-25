export interface Project {
  name: string;
  owner: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  updated: string;
}

export const projects: Project[] = [
  { name: "Atlas migration", owner: "Priya Raman", updated: "2026-11-30" },
  { name: "Billing revamp", owner: "Tom Okafor", updated: "2026-12-18" },
  { name: "Customer portal", owner: "Mei Lin", updated: "2026-10-07" },
  { name: "Design system", owner: "Jonas Weber", updated: "2026-12-22" },
  { name: "Mobile onboarding", owner: "Sara Haddad", updated: "2026-09-14" },
  { name: "Search tuning", owner: "Diego Alvarez", updated: "2026-12-03" },
];
