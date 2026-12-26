import type { StatDeltaDirection } from "@jwrighty/cedar-react";

export interface Kpi {
  id: string;
  name: string;
  value: string;
  /** Plain-language change versus last week, shown as text (not colour alone). */
  change: string;
  /** Whether the change is good, bad, or neither. Independent of up/down. */
  direction: StatDeltaDirection;
}

/** This week's KPIs. In-memory only; there is no backend. */
export const weeklyKpis: Kpi[] = [
  {
    id: "active-users",
    name: "Active users",
    value: "1,284",
    change: "Up 8% vs last week",
    direction: "positive", // more users is good
  },
  {
    id: "failed-jobs",
    name: "Failed jobs",
    value: "17",
    change: "Up 5 vs last week",
    direction: "negative", // more failures is bad
  },
  {
    id: "median-response-time",
    name: "Median response time",
    value: "412 ms",
    change: "No change vs last week",
    direction: "neutral",
  },
];
