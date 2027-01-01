export const WORKSPACE_NAME = "Northwind Research";

export type Member = {
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
};

// Made-up people for the prototype; kept in memory, no backend.
export const members: Member[] = [
  { name: "Amara Okafor", email: "amara.okafor@example.com", role: "Owner" },
  { name: "Ben Lindqvist", email: "ben.lindqvist@example.com", role: "Admin" },
  { name: "Chloe Martin", email: "chloe.martin@example.com", role: "Member" },
  { name: "Daniel Ortiz", email: "daniel.ortiz@example.com", role: "Member" },
  { name: "Priya Raman", email: "priya.raman@example.com", role: "Viewer" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
