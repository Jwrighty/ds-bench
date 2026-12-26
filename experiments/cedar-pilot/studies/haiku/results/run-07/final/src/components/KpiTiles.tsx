import { Inline, Stat, type StatDeltaDirection } from "@jwrighty/cedar-react";

export interface Kpi {
  id: string;
  label: string;
  value: string;
  /** Change compared with last week, as shown to the user. */
  change: string;
  /**
   * Whether the change is good, bad or neither. This is independent of the
   * direction of movement: an increase in failed jobs is bad news.
   */
  sentiment: StatDeltaDirection;
}

/** Spoken/visible verdict so the meaning doesn't rest on colour alone. */
const verdict: Record<StatDeltaDirection, string | null> = {
  positive: "good",
  negative: "bad",
  neutral: null,
};

/** This week's figures, held in memory until a backend exists. */
export const weeklyKpis: Kpi[] = [
  {
    id: "active-users",
    label: "Active users",
    value: "1,284",
    change: "▲ Up 8% vs last week",
    sentiment: "positive",
  },
  {
    id: "failed-jobs",
    label: "Failed jobs",
    value: "17",
    change: "▲ Up 5 vs last week",
    sentiment: "negative",
  },
  {
    id: "median-response-time",
    label: "Median response time",
    value: "412 ms",
    change: "No change vs last week",
    sentiment: "neutral",
  },
];

export function KpiTiles({ kpis = weeklyKpis }: { kpis?: Kpi[] }) {
  return (
    <Inline gap="md">
      {kpis.map((kpi) => (
        <Stat
          key={kpi.id}
          label={kpi.label}
          value={kpi.value}
          delta={{
            direction: kpi.sentiment,
            value: (
              <>
                {kpi.change}
                {verdict[kpi.sentiment] && (
                  <span>{` (${verdict[kpi.sentiment]})`}</span>
                )}
              </>
            ),
          }}
          style={{ flex: "1 1 200px" }}
        />
      ))}
    </Inline>
  );
}
