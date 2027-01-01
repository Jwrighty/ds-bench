export const WORKSPACE_NAME = "Northwind Research";

export type Member = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
};

// Made-up people for the prototype. No backend.
export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Ben Lindqvist", email: "ben.lindqvist@northwind.example", role: "Admin" },
  { id: "m3", name: "Chloe Martin", email: "chloe.martin@northwind.example", role: "Member" },
  { id: "m4", name: "Dev Patel", email: "dev.patel@northwind.example", role: "Member" },
  { id: "m5", name: "Elena Rossi", email: "elena.rossi@northwind.example", role: "Admin" },
];

export const billing = {
  plan: "Team",
  monthlyPrice: "£240",
  // Stored as a UTC date so the displayed day does not shift with local time zone.
  nextInvoiceDate: new Date(Date.UTC(2027, 1, 1)),
};

export function formatInvoiceDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
