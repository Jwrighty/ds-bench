export interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO calendar date, YYYY-MM-DD. */
  updatedAt: string;
}

export const projects: readonly Project[] = [
  { id: "atlas", name: "Atlas migration", owner: "Priya Raman", updatedAt: "2026-12-18" },
  { id: "beacon", name: "Beacon alerts", owner: "Tom Okafor", updatedAt: "2026-12-23" },
  { id: "harbour", name: "Harbour checkout", owner: "Mei Lin", updatedAt: "2026-11-30" },
  { id: "juniper", name: "Juniper onboarding", owner: "Sam Ortiz", updatedAt: "2026-12-21" },
  { id: "lantern", name: "Lantern reporting", owner: "Ana Costa", updatedAt: "2026-10-07" },
  { id: "quarry", name: "Quarry search", owner: "Jonas Weber", updatedAt: "2026-12-09" },
];
