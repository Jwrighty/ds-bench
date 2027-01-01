import { useCallback, useMemo, useState } from "react";

/**
 * Multi-select for the runs on screen.
 *
 * Selection is kept by run id, so it survives sorting and filtering. Only the
 * selected runs that are currently visible are counted and acted on, so the
 * count shown always matches what "Flag selected" will flag.
 */
export function useRunSelection(visibleIds: readonly string[]) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(),
  );

  const selectedIds = useMemo(
    () => visibleIds.filter((id) => selected.has(id)),
    [visibleIds, selected],
  );
  const allVisibleSelected =
    visibleIds.length > 0 && selectedIds.length === visibleIds.length;
  const someVisibleSelected = selectedIds.length > 0 && !allVisibleSelected;

  const isSelected = useCallback((id: string) => selected.has(id), [selected]);

  const setOne = useCallback((id: string, on: boolean) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const toggleVisible = useCallback(() => {
    const select = !allVisibleSelected;
    setSelected((prev) => {
      const next = new Set(prev);
      for (const id of visibleIds) {
        if (select) next.add(id);
        else next.delete(id);
      }
      return next;
    });
  }, [allVisibleSelected, visibleIds]);

  const clear = useCallback(() => setSelected(new Set()), []);

  return {
    selectedIds,
    count: selectedIds.length,
    allVisibleSelected,
    someVisibleSelected,
    isSelected,
    setOne,
    toggleVisible,
    clear,
  };
}
