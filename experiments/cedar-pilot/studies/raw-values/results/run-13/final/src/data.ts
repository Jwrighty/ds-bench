export const workspaceName = "Northwind Research";

export type Member = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
};

export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Lukas Brandt", email: "lukas.brandt@northwind.example", role: "Admin" },
  { id: "m3", name: "Priya Raman", email: "priya.raman@northwind.example", role: "Member" },
  { id: "m4", name: "Tomás Herrera", email: "tomas.herrera@northwind.example", role: "Member" },
  { id: "m5", name: "Hannah Lindqvist", email: "hannah.lindqvist@northwind.example", role: "Admin" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
