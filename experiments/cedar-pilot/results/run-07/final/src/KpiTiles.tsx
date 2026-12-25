import { Inline, Stat, Text, type StatDeltaDirection } from "@jwrighty/cedar-react";

export interface Kpi {
  name: string;
  value: string;
  /** How the value moved since last week. */
  change: { trend: "up" | "down"; amount: string } | { trend: "flat" };
  /** Whether that movement is good news. Set per KPI, because up is not always good. */
  sentiment: StatDeltaDirection;
}

const trends = {
  up: { arrow: "↑", word: "Up" },
  down: { arrow: "↓", word: "Down" },
  flat: { arrow: "→", word: "No change" },
};

// Spelled out so the meaning never depends on colour alone.
const verdicts: Record<StatDeltaDirection, string> = {
  positive: "Good news",
  negative: "Bad news",
  neutral: "Neither good nor bad",
};

function KpiTile({ name, value, change, sentiment }: Kpi) {
  const { arrow, word } = trends[change.trend];

  return (
    <Stat
      label={name}
      value={value}
      delta={{
        direction: sentiment,
        value: (
          <>
            <span aria-hidden="true">{arrow} </span>
            {change.trend === "flat" ? word : `${word} ${change.amount}`}
          </>
        ),
      }}
      visual={
        <Text size="sm" tone="muted">
          {verdicts[sentiment]} · compared with last week
        </Text>
      }
    />
  );
}

export function KpiTiles({ kpis }: { kpis: Kpi[] }) {
  return (
    <Inline
      as="ul"
      gap="lg"
      aria-label="Key figures this week"
      // Tiles in the same row share a height.
      style={{ alignItems: "stretch", listStyle: "none", margin: 0, padding: 0 }}
    >
      {kpis.map((kpi) => (
        <li key={kpi.name} style={{ display: "grid", flex: "1 1 16rem" }}>
          <KpiTile {...kpi} />
        </li>
      ))}
    </Inline>
  );
}
