import { Heading, Inline, Stack, Stat, Text } from "@jwrighty/cedar-react";
import type { StatProps } from "@jwrighty/cedar-react";
import "./App.css";

type Kpi = Pick<StatProps, "value" | "delta"> & { label: string };

// `direction` says whether the change is good or bad news, not which way the
// number moved. The text repeats that verdict so it doesn't rely on colour.
const kpis: Kpi[] = [
  {
    label: "Active users",
    value: "1,284",
    delta: { direction: "positive", value: "Up 8% · Good" },
  },
  {
    label: "Failed jobs",
    value: "17",
    delta: { direction: "negative", value: "Up 5 · Bad" },
  },
  {
    label: "Median response time",
    value: "412 ms",
    delta: { direction: "neutral", value: "No change" },
  },
];

export default function App() {
  return (
    <Stack as="main" gap="lg" className="overview">
      <Stack gap="sm">
        <Heading level={1}>Weekly overview</Heading>
        <Text tone="muted">This week, compared with last week.</Text>
      </Stack>
      <Inline as="ul" gap="md" className="kpi-row" aria-label="Key metrics">
        {kpis.map((kpi) => (
          <li key={kpi.label} className="kpi-row__item">
            <Stat {...kpi} className="kpi-row__tile" />
          </li>
        ))}
      </Inline>
    </Stack>
  );
}
