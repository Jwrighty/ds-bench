export const WORKSPACE_NAME = "Northwind Research";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
}

export const MEMBERS: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Liam Fraser", email: "liam.fraser@northwind.example", role: "Admin" },
  { id: "m3", name: "Priya Raman", email: "priya.raman@northwind.example", role: "Member" },
  { id: "m4", name: "Tomasz Nowak", email: "tomasz.nowak@northwind.example", role: "Member" },
  { id: "m5", name: "Hannah Lindqvist", email: "hannah.lindqvist@northwind.example", role: "Member" },
];

export const BILLING = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
