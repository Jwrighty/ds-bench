import type { StatDeltaDirection } from "@jwrighty/cedar-react";

export type KpiChange = {
  /** Direction of the change: "up", "down", or "flat" versus last week. */
  trend: "up" | "down" | "flat";
  /** Absolute change as shown to the user, e.g. "8%" or "5". */
  amount: string;
  /** Whether this change is good news, bad news, or neither. Up is not always good. */
  sentiment: "good" | "bad" | "neutral";
};

export type Kpi = {
  id: string;
  name: string;
  value: string;
  change: KpiChange;
};

// In-memory data for this week's overview. There is no backend yet.
export const kpis: Kpi[] = [
  {
    id: "active-users",
    name: "Active users",
    value: "1,284",
    change: { trend: "up", amount: "8%", sentiment: "good" },
  },
  {
    id: "failed-jobs",
    name: "Failed jobs",
    value: "17",
    change: { trend: "up", amount: "5", sentiment: "bad" },
  },
  {
    id: "median-response-time",
    name: "Median response time",
    value: "412 ms",
    change: { trend: "flat", amount: "", sentiment: "neutral" },
  },
];

const sentimentToDirection: Record<KpiChange["sentiment"], StatDeltaDirection> = {
  good: "positive",
  bad: "negative",
  neutral: "neutral",
};

/** Maps a KPI change to the text and Cedar delta direction used to render it. */
export function describeChange(change: KpiChange): {
  direction: StatDeltaDirection;
  text: string;
} {
  const direction = sentimentToDirection[change.sentiment];

  if (change.trend === "flat") {
    return { direction, text: "No change vs last week" };
  }

  const arrow = change.trend === "up" ? "▲" : "▼";
  const sign = change.trend === "up" ? "+" : "−";
  const verdict = change.sentiment === "good" ? "good" : change.sentiment === "bad" ? "bad" : "neutral";

  return {
    direction,
    text: `${arrow} ${sign}${change.amount} vs last week (${verdict})`,
  };
}
