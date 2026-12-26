import { useState } from "react";

import type { Run } from "../lib/domain";

/**
 * Which of the runs on screen are selected.
 *
 * Only runs currently shown count: one hidden by a filter or re-sort is not
 * counted or acted on, and is selected again if it comes back into view.
 */
export function useRunSelection(visibleRuns: Run[]) {
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const selected: ReadonlySet<string> = new Set(
    visibleRuns.filter((run) => picked.has(run.id)).map((run) => run.id),
  );

  return {
    selected,
    allSelected:
      visibleRuns.length > 0 && selected.size === visibleRuns.length,
    toggle(id: string, isSelected: boolean) {
      setPicked((current) => {
        const next = new Set(current);
        if (isSelected) next.add(id);
        else next.delete(id);
        return next;
      });
    },
    selectAll() {
      setPicked(new Set(visibleRuns.map((run) => run.id)));
    },
    clear() {
      setPicked(new Set());
    },
  };
}
