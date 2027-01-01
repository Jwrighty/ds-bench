export const WORKSPACE_NAME = "Northwind Research";

export interface Member {
  id: string;
  name: string;
  email: string;
  role: "Owner" | "Admin" | "Member";
}

export const members: Member[] = [
  { id: "m1", name: "Priya Nair", email: "priya.nair@example.com", role: "Owner" },
  { id: "m2", name: "Tom Bradley", email: "tom.bradley@example.com", role: "Admin" },
  { id: "m3", name: "Sofia Alvarez", email: "sofia.alvarez@example.com", role: "Member" },
  { id: "m4", name: "Jonah Kim", email: "jonah.kim@example.com", role: "Member" },
  { id: "m5", name: "Hannah Muller", email: "hannah.muller@example.com", role: "Member" },
];

export const billing = {
  plan: "Team",
  monthlyPriceGbp: 240,
  // Stored as an ISO date in UTC so the displayed day never shifts with the viewer's timezone.
  nextInvoiceDate: "2027-02-01",
};

export function formatMonthlyPrice(gbp: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(gbp);
}

export function formatInvoiceDate(isoDate: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${isoDate}T00:00:00Z`));
}
