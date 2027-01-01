export const WORKSPACE_NAME = "Northwind Research";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
}

// Made-up people for the prototype; there is no backend.
export const MEMBERS: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Ben Client", email: "ben.client@northwind.example", role: "Admin" },
  { id: "m3", name: "Chloe Martin", email: "chloe.martin@northwind.example", role: "Member" },
  { id: "m4", name: "Dev Patel", email: "dev.patel@northwind.example", role: "Member" },
  { id: "m5", name: "Elena Rossi", email: "elena.rossi@northwind.example", role: "Member" },
];

export const BILLING = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
