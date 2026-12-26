import { Inline, Stat } from "@jwrighty/cedar-react";
import type { Kpi } from "./kpis";

interface KpiTilesProps {
  kpis: Kpi[];
}

/**
 * A wrapping row of KPI tiles. Each tile's delta direction carries the
 * good / bad / neutral meaning, so "up" can render as bad (e.g. failed jobs).
 */
export function KpiTiles({ kpis }: KpiTilesProps) {
  return (
    <Inline gap="md" role="list" aria-label="Weekly KPIs">
      {kpis.map((kpi) => (
        <Stat
          key={kpi.id}
          role="listitem"
          label={kpi.name}
          value={kpi.value}
          delta={{ direction: kpi.direction, value: kpi.change }}
          style={{ flex: "1 1 14rem", minWidth: "14rem" }}
        />
      ))}
    </Inline>
  );
}
