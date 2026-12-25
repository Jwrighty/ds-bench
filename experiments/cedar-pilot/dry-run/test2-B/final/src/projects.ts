export interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO 8601 date (YYYY-MM-DD). */
  updated: string;
}

export const projects: Project[] = [
  { id: "atlas", name: "Atlas migration", owner: "Priya Raman", updated: "2026-11-18" },
  { id: "beacon", name: "Beacon alerts", owner: "Tom Okafor", updated: "2026-12-21" },
  { id: "compass", name: "Compass onboarding", owner: "Mei Lin", updated: "2026-10-02" },
  { id: "driftwood", name: "Driftwood billing", owner: "Sam Keller", updated: "2026-12-09" },
  { id: "ember", name: "Ember mobile app", owner: "Ana Costa", updated: "2026-12-23" },
  { id: "fjord", name: "Fjord reporting", owner: "Jonas Berg", updated: "2026-09-14" },
];
