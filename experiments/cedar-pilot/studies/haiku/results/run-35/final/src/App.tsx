import { Heading, Inline, Stat } from "@jwrighty/cedar-react";
import type { StatDeltaDirection } from "@jwrighty/cedar-react";
import "./App.css";

type Kpi = {
  id: string;
  label: string;
  value: string;
  change: string;
  /**
   * Whether the change is good, bad or neutral news.
   * This is independent of whether the number went up or down.
   */
  direction: StatDeltaDirection;
};

// In-memory data for this week. There is no backend.
const kpis: Kpi[] = [
  {
    id: "active-users",
    label: "Active users",
    value: "1,284",
    change: "Up 8% vs last week",
    direction: "positive",
  },
  {
    id: "failed-jobs",
    label: "Failed jobs",
    value: "17",
    change: "Up 5 vs last week",
    direction: "negative",
  },
  {
    id: "median-response-time",
    label: "Median response time",
    value: "412 ms",
    change: "No change vs last week",
    direction: "neutral",
  },
];

export default function App() {
  return (
    <main className="weekly-overview">
      <Heading level={1} size="xl">
        Weekly overview
      </Heading>
      <Inline as="section" gap="md" aria-label="Key performance indicators">
        {kpis.map((kpi) => (
          <Stat
            key={kpi.id}
            className="kpi-tile"
            padding="lg"
            label={kpi.label}
            value={kpi.value}
            delta={{ direction: kpi.direction, value: kpi.change }}
          />
        ))}
      </Inline>
    </main>
  );
}
