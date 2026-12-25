export interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO calendar date, so string order is date order. */
  updated: string;
}

export const projects: Project[] = [
  { id: "atlas", name: "Atlas migration", owner: "Priya Raman", updated: "2026-12-18" },
  { id: "beacon", name: "Beacon alerts", owner: "Tomás Ortega", updated: "2026-12-23" },
  { id: "compass", name: "Compass onboarding", owner: "Mei Lin", updated: "2026-11-30" },
  { id: "driftwood", name: "Driftwood billing", owner: "Sam Okafor", updated: "2026-12-21" },
  { id: "ember", name: "Ember mobile app", owner: "Hana Sato", updated: "2026-10-14" },
  { id: "foxglove", name: "Foxglove reporting", owner: "Jonas Weber", updated: "2026-12-09" },
];
