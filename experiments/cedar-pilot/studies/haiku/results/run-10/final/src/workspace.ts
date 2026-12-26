export interface Workspace {
  id: string;
  name: string;
  memberCount: number;
  projectCount: number;
}

// In-memory data only: there is no backend in this app.
export const northwindResearch: Workspace = {
  id: "ws_northwind_research",
  name: "Northwind Research",
  memberCount: 14,
  projectCount: 32,
};
