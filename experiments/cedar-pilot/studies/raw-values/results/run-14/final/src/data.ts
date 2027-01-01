export const WORKSPACE_NAME = "Northwind Research";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
}

// Made-up people for the prototype; there is no backend.
export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@example.com", role: "Owner" },
  { id: "m2", name: "Ben Lindqvist", email: "ben.lindqvist@example.com", role: "Admin" },
  { id: "m3", name: "Chloe Martin", email: "chloe.martin@example.com", role: "Member" },
  { id: "m4", name: "Dev Patel", email: "dev.patel@example.com", role: "Member" },
  { id: "m5", name: "Elena Rossi", email: "elena.rossi@example.com", role: "Viewer" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
