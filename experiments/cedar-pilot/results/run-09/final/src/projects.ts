export interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO date, YYYY-MM-DD. */
  updated: string;
}

export const projects: Project[] = [
  { id: "atlas", name: "Atlas migration", owner: "Priya Raman", updated: "2026-12-18" },
  { id: "beacon", name: "Beacon alerts", owner: "Tom Okafor", updated: "2026-11-30" },
  { id: "harbor", name: "Harbor billing", owner: "Mei Lin", updated: "2026-12-22" },
  { id: "juniper", name: "Juniper onboarding", owner: "Sam Ortiz", updated: "2026-10-07" },
  { id: "lantern", name: "Lantern search", owner: "Ana Kovač", updated: "2026-12-23" },
  { id: "quarry", name: "Quarry reporting", owner: "Jonas Berg", updated: "2026-12-04" },
];
