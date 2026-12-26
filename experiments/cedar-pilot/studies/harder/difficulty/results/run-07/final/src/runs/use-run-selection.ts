import { useState } from "react";

import type { Run } from "../lib/domain";

/**
 * Which runs are selected. Only runs currently on screen count as selected, so
 * a bulk action never touches a row the user cannot see. A run hidden by a
 * filter or sort is selected again if it comes back into view.
 */
export function useRunSelection(visibleRuns: Run[]) {
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set());
  const selectedIds = visibleRuns
    .filter((run) => checked.has(run.id))
    .map((run) => run.id);

  return {
    selectedIds,
    isSelected: (id: string) => checked.has(id),
    isAllSelected:
      visibleRuns.length > 0 && selectedIds.length === visibleRuns.length,
    toggle(id: string, selected: boolean) {
      setChecked((current) => {
        const next = new Set(current);
        if (selected) next.add(id);
        else next.delete(id);
        return next;
      });
    },
    selectAll() {
      setChecked(new Set(visibleRuns.map((run) => run.id)));
    },
    clear() {
      setChecked(new Set());
    },
  };
}
