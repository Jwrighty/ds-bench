import { Inline, Stat } from "@jwrighty/cedar-react";
import { describeChange, kpis } from "./kpis";

/** A responsive row of KPI tiles that wraps onto new lines when space runs out. */
export default function KpiTiles() {
  return (
    <Inline gap="md" role="list" aria-label="Key performance indicators">
      {kpis.map((kpi) => {
        const { direction, text } = describeChange(kpi.change);
        return (
          <Stat
            key={kpi.id}
            role="listitem"
            label={kpi.name}
            value={kpi.value}
            delta={{ direction, value: text }}
            style={{ flex: "1 1 14rem" }}
          />
        );
      })}
    </Inline>
  );
}
