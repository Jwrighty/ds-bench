export const WORKSPACE_NAME = "Northwind Research";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
}

export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Tomás Relvas", email: "tomas.relvas@northwind.example", role: "Admin" },
  { id: "m3", name: "Priya Raman", email: "priya.raman@northwind.example", role: "Member" },
  { id: "m4", name: "Ben Halvorsen", email: "ben.halvorsen@northwind.example", role: "Member" },
  { id: "m5", name: "Mei Tanaka", email: "mei.tanaka@northwind.example", role: "Viewer" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
