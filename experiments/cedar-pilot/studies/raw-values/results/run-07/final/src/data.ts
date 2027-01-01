export const WORKSPACE_NAME = "Northwind Research";

export type Role = "Owner" | "Admin" | "Member";

export interface Member {
  name: string;
  email: string;
  role: Role;
}

export const MEMBERS: Member[] = [
  { name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { name: "Lukas Brandt", email: "lukas.brandt@northwind.example", role: "Admin" },
  { name: "Priya Raman", email: "priya.raman@northwind.example", role: "Member" },
  { name: "Tomás Silva", email: "tomas.silva@northwind.example", role: "Member" },
  { name: "Hannah Lind", email: "hannah.lind@northwind.example", role: "Member" },
];

export const BILLING = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
