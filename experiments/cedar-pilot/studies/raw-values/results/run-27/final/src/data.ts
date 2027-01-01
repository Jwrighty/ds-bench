export const WORKSPACE_NAME = "Northwind Research";

export type Member = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member" | "Viewer";
};

export const members: Member[] = [
  { id: "1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "2", name: "Tom Lindqvist", email: "tom.lindqvist@northwind.example", role: "Admin" },
  { id: "3", name: "Priya Raman", email: "priya.raman@northwind.example", role: "Member" },
  { id: "4", name: "Jonah Castillo", email: "jonah.castillo@northwind.example", role: "Member" },
  { id: "5", name: "Elin Haugen", email: "elin.haugen@northwind.example", role: "Viewer" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  nextInvoiceDate: "1 February 2027",
};
