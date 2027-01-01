export type Member = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
};

export const workspaceName = "Northwind Research";

export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Ben Fischer", email: "ben.fischer@northwind.example", role: "Admin" },
  { id: "m3", name: "Chloe Martin", email: "chloe.martin@northwind.example", role: "Member" },
  { id: "m4", name: "Dev Patel", email: "dev.patel@northwind.example", role: "Member" },
  { id: "m5", name: "Elena Rossi", email: "elena.rossi@northwind.example", role: "Viewer" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240 per month",
  nextInvoiceDate: "1 February 2027",
};
