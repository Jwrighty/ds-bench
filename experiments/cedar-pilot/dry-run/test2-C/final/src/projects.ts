export interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO calendar date, so that string order is date order. */
  updated: string;
}

export const projects: Project[] = [
  { id: "atlas", name: "Atlas migration", owner: "Priya Raman", updated: "2026-12-18" },
  { id: "beacon", name: "Beacon alerts", owner: "Tom Okafor", updated: "2026-12-23" },
  { id: "harbor", name: "Harbor billing", owner: "Lena Fischer", updated: "2026-11-30" },
  { id: "juniper", name: "Juniper onboarding", owner: "Marco Silva", updated: "2026-12-21" },
  { id: "meadow", name: "Meadow mobile app", owner: "Aiko Tanaka", updated: "2026-10-07" },
  { id: "quartz", name: "Quartz reporting", owner: "Sam Whitfield", updated: "2026-12-09" },
];
