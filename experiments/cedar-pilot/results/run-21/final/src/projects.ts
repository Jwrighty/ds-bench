export interface Project {
  id: string;
  name: string;
  owner: string;
  /** ISO calendar date, so string comparison orders by time. */
  updatedOn: string;
}

export const projects: Project[] = [
  { id: "atlas", name: "Atlas migration", owner: "Priya Raman", updatedOn: "2026-12-18" },
  { id: "beacon", name: "Beacon alerts", owner: "Tomás Herrera", updatedOn: "2026-12-23" },
  { id: "harbor", name: "Harbor checkout", owner: "Mei Lin", updatedOn: "2026-11-30" },
  { id: "juniper", name: "Juniper onboarding", owner: "Sam Okafor", updatedOn: "2026-12-21" },
  { id: "lantern", name: "Lantern search", owner: "Nadia Petrova", updatedOn: "2026-10-14" },
  { id: "quill", name: "Quill editor", owner: "Jonas Weber", updatedOn: "2026-12-09" },
];
