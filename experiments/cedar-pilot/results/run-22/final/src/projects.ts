export interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO calendar date. */
  updated: string;
}

export const projects: Project[] = [
  { id: "atlas", name: "Atlas migration", owner: "Priya Raman", updated: "2026-12-18" },
  { id: "billing", name: "Billing refresh", owner: "Tom Okafor", updated: "2026-12-22" },
  { id: "harbor", name: "Harbor onboarding", owner: "Lena Fischer", updated: "2026-11-30" },
  { id: "lantern", name: "Lantern search", owner: "Diego Alvarez", updated: "2026-12-23" },
  { id: "mobile", name: "Mobile offline mode", owner: "Mei Tanaka", updated: "2026-12-09" },
  { id: "quarterly", name: "Quarterly reporting", owner: "Sam Whitfield", updated: "2026-10-14" },
];
