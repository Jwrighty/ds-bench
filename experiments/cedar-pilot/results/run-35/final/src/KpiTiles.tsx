import { Inline, Stat, Text, type StatProps } from "@jwrighty/cedar-react";
import "./KpiTiles.css";

interface Kpi {
  name: string;
  value: string;
  // `direction` sets the colour and means good/bad news, not up/down.
  // The text names the verdict too, so it does not rely on colour.
  change: NonNullable<StatProps["delta"]>;
}

const thisWeek: Kpi[] = [
  {
    name: "Active users",
    value: "1,284",
    change: { direction: "positive", value: "Up 8% · Good" },
  },
  {
    name: "Failed jobs",
    value: "17",
    change: { direction: "negative", value: "Up 5 · Bad" },
  },
  {
    name: "Median response time",
    value: "412 ms",
    change: { direction: "neutral", value: "No change" },
  },
];

export function KpiTiles() {
  return (
    <Inline as="ul" gap="md" className="kpi-tiles" aria-label="This week's KPIs">
      {thisWeek.map((kpi) => (
        <li key={kpi.name} className="kpi-tiles__item">
          <Stat
            label={kpi.name}
            value={kpi.value}
            delta={kpi.change}
            visual={
              <Text size="sm" tone="muted">
                Compared with last week
              </Text>
            }
          />
        </li>
      ))}
    </Inline>
  );
}
