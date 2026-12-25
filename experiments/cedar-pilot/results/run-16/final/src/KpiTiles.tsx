import { Stat, type StatDeltaDirection } from "@jwrighty/cedar-react";

export interface Kpi {
  name: string;
  value: string;
  change: string;
  /** Whether the change is good or bad news, independent of whether the number rose or fell. */
  sentiment: StatDeltaDirection;
}

// Colour alone is not enough to tell good from bad, so the verdict is also spelled out.
const verdict: Record<StatDeltaDirection, string> = {
  positive: " · Good",
  negative: " · Bad",
  neutral: "",
};

export function KpiTiles({ kpis }: { kpis: Kpi[] }) {
  return (
    <ul className="kpi-tiles">
      {kpis.map((kpi) => (
        <li key={kpi.name}>
          <Stat
            label={kpi.name}
            value={kpi.value}
            delta={{
              direction: kpi.sentiment,
              value: `${kpi.change}${verdict[kpi.sentiment]}`,
            }}
          />
        </li>
      ))}
    </ul>
  );
}
