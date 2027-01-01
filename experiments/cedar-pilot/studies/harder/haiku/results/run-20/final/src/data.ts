export const WORKSPACE_NAME = "Northwind Research";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
}

export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Tomás Reyes", email: "tomas.reyes@northwind.example", role: "Admin" },
  { id: "m3", name: "Priya Raman", email: "priya.raman@northwind.example", role: "Member" },
  { id: "m4", name: "Ben Whitfield", email: "ben.whitfield@northwind.example", role: "Member" },
  { id: "m5", name: "Sofia Lindqvist", email: "sofia.lindqvist@northwind.example", role: "Viewer" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
