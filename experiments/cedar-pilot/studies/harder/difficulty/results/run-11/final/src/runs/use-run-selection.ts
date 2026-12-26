import { useState } from "react";

import type { Run } from "../lib/domain";

/**
 * Which of the runs on screen are selected. A run that leaves the screen (by
 * filtering or sorting) is deselected, so a bulk action only ever touches runs
 * the person can see, and the count always matches the ticked rows.
 */
export function useRunSelection(runs: Run[]) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  const visible = runs.filter((run) => selected.has(run.id));
  // Adjusting state during render, so a stale selection is never painted.
  if (visible.length !== selected.size) {
    setSelected(new Set(visible.map((run) => run.id)));
  }

  return {
    selectedIds: visible.map((run) => run.id),
    isSelected: (id: string) => selected.has(id),
    allSelected: runs.length > 0 && visible.length === runs.length,
    someSelected: visible.length > 0 && visible.length < runs.length,
    toggle: (id: string, on: boolean) =>
      setSelected((current) => {
        const next = new Set(current);
        if (on) next.add(id);
        else next.delete(id);
        return next;
      }),
    toggleAll: (on: boolean) =>
      setSelected(new Set(on ? runs.map((run) => run.id) : [])),
    clear: () => setSelected(new Set()),
  };
}
