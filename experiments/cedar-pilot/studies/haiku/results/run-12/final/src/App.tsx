import { Heading, Inline, Stack, Stat } from "@jwrighty/cedar-react";
import type { StatDeltaDirection } from "@jwrighty/cedar-react";
import "./App.css";

type Kpi = {
  id: string;
  label: string;
  value: string;
  change: string;
  /** Whether the change is good, bad, or neither. Direction is not the same as good/bad. */
  sentiment: "good" | "bad" | "neutral";
  direction: StatDeltaDirection;
};

// In-memory data for this week. There is no backend.
const kpis: Kpi[] = [
  {
    id: "active-users",
    label: "Active users",
    value: "1,284",
    change: "+8% vs last week (good)",
    sentiment: "good",
    direction: "positive",
  },
  {
    id: "failed-jobs",
    label: "Failed jobs",
    value: "17",
    change: "+5 vs last week (bad)",
    sentiment: "bad",
    // Failed jobs going up is bad news, so it uses the negative treatment.
    direction: "negative",
  },
  {
    id: "median-response-time",
    label: "Median response time",
    value: "412 ms",
    change: "No change vs last week",
    sentiment: "neutral",
    direction: "neutral",
  },
];

export default function App() {
  return (
    <Stack as="main" gap="lg">
      <Heading level={1} size="lg">
        Weekly overview
      </Heading>
      <Inline as="section" gap="md" aria-label="Key metrics this week">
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
    </Stack>
  );
}
