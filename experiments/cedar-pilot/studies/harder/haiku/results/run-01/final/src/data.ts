export const workspaceName = "Northwind Research";

export type Member = {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
};

// Made-up sample data; there is no backend.
export const members: Member[] = [
  { id: "m1", name: "Amara Okafor", email: "amara.okafor@northwind.example", role: "Owner" },
  { id: "m2", name: "Ben Lindqvist", email: "ben.lindqvist@northwind.example", role: "Admin" },
  { id: "m3", name: "Chloe Martin", email: "chloe.martin@northwind.example", role: "Member" },
  { id: "m4", name: "Dev Patel", email: "dev.patel@northwind.example", role: "Member" },
  { id: "m5", name: "Elena Rossi", email: "elena.rossi@northwind.example", role: "Admin" },
];

export const billing = {
  plan: "Team",
  monthlyPriceGbp: 240,
  // ISO date (UTC). Made-up.
  nextInvoiceDate: "2027-02-01",
};

export function formatPrice(gbp: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(gbp);
}

export function formatDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
