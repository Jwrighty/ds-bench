import { Heading, Inline, Stack, Stat, Text } from "@jwrighty/cedar-react";
import type { StatProps } from "@jwrighty/cedar-react";
import "./App.css";

// `direction` says whether the change is good news (positive), bad news
// (negative) or neither (neutral). It is not whether the number went up or down.
// The delta text repeats that in words so it does not rely on colour.
const kpis: Array<Pick<StatProps, "value" | "delta"> & { label: string }> = [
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
        <Text>This week, with changes compared with last week.</Text>
      </Stack>
      <Inline as="ul" gap="lg" className="kpi-row" aria-label="Key metrics">
        {kpis.map((kpi) => (
          <li key={kpi.label} className="kpi-row__item">
            <Stat {...kpi} />
          </li>
        ))}
      </Inline>
    </Stack>
  );
}
