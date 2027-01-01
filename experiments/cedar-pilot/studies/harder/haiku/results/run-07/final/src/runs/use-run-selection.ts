import { useCallback, useEffect, useState } from "react";

/**
 * Which runs are selected on the runs screen, by id.
 *
 * Selection only ever covers the rows passed in as `visibleIds`. When those
 * rows change (filter, sort, or a new page), selected ids that are no longer
 * on screen are dropped, so a bulk action can never touch a hidden run.
 */
export function useRunSelection(visibleIds: readonly string[]) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  // Joined so effects only re-run when the visible set actually changes. Run
  // ids never contain a newline, so the join is unambiguous.
  const visibleKey = visibleIds.join("\n");
  useEffect(() => {
    const visible = new Set(visibleKey === "" ? [] : visibleKey.split("\n"));
    setSelected((prev) => {
      const next = new Set([...prev].filter((id) => visible.has(id)));
      return next.size === prev.size ? prev : next;
    });
  }, [visibleKey]);

  const isSelected = useCallback((id: string) => selected.has(id), [selected]);

  const setOne = useCallback((id: string, on: boolean) => {
    setSelected((prev) => {
      if (prev.has(id) === on) return prev;
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const setAll = useCallback(
    (on: boolean) => {
      setSelected(on && visibleKey !== "" ? new Set(visibleKey.split("\n")) : new Set());
    },
    [visibleKey],
  );

  const clear = useCallback(() => setSelected(new Set()), []);

  return {
    selectedIds: [...selected],
    count: selected.size,
    isSelected,
    setOne,
    setAll,
    clear,
  };
}
