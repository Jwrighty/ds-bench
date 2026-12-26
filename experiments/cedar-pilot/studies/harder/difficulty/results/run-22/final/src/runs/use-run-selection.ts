import { useState } from "react";

import type { Run } from "../lib/domain";

/**
 * Which runs are selected. A run that stops matching the filters is dropped, so
 * a bulk action never touches a run that has been filtered out of the list.
 * Sorting keeps the selection, even if a run moves to a page not yet shown.
 */
export function useRunSelection(matching: Run[]) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  if (selected.size > 0) {
    const kept = matching.filter((run) => selected.has(run.id));
    if (kept.length !== selected.size) {
      setSelected(new Set(kept.map((run) => run.id)));
    }
  }

  function setMany(ids: string[], isSelected: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (isSelected) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }

  return { selected, setMany, clear: () => setSelected(new Set()) };
}
