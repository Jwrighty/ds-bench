export type Sentiment = "good" | "bad" | "neutral";

export interface Kpi {
  id: string;
  name: string;
  value: string;
  /** Human-readable change versus last week, e.g. "Up 8%". */
  change: string;
  /** Whether the change is good news, bad news, or neither. */
  sentiment: Sentiment;
}

// In-memory data for this week. Direction of travel and whether that
// direction is good are separate: "up" is bad for failed jobs.
export const weeklyKpis: Kpi[] = [
  {
    id: "active-users",
    name: "Active users",
    value: "1,284",
    change: "Up 8% vs last week",
    sentiment: "good",
  },
  {
    id: "failed-jobs",
    name: "Failed jobs",
    value: "17",
    change: "Up 5 vs last week",
    sentiment: "bad",
  },
  {
    id: "median-response-time",
    name: "Median response time",
    value: "412 ms",
    change: "No change vs last week",
    sentiment: "neutral",
  },
];
