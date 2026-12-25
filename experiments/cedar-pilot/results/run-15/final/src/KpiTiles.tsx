import { Stat, type StatDeltaDirection } from "@jwrighty/cedar-react";

export interface Kpi {
  name: string;
  value: string;
  change: {
    trend: "up" | "down" | "flat";
    /** Size of the change, e.g. "8%". Omitted when nothing changed. */
    amount?: string;
    /** Whether the change is good news. Independent of the trend: up is not always good. */
    sentiment: StatDeltaDirection;
  };
}

const trends = {
  up: { arrow: "↑", label: "Up" },
  down: { arrow: "↓", label: "Down" },
  flat: { arrow: "→", label: "No change" },
};

// Spelled out so that good and bad news don't rely on colour alone.
const verdicts: Record<StatDeltaDirection, string | null> = {
  positive: "Good",
  negative: "Bad",
  neutral: null,
};

function ChangeSummary({ trend, amount, sentiment }: Kpi["change"]) {
  const { arrow, label } = trends[trend];
  const verdict = verdicts[sentiment];

  return (
    <>
      <span aria-hidden="true">{arrow} </span>
      {[label, amount].filter(Boolean).join(" ")}
      {verdict && ` · ${verdict}`}
    </>
  );
}

export function KpiTiles({ kpis }: { kpis: Kpi[] }) {
  return (
    <ul className="kpi-tiles">
      {kpis.map((kpi) => (
        <li key={kpi.name}>
          <Stat
            label={kpi.name}
            value={kpi.value}
            delta={{ direction: kpi.change.sentiment, value: <ChangeSummary {...kpi.change} /> }}
          />
        </li>
      ))}
    </ul>
  );
}
