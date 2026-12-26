import { useState } from "react";

/**
 * Which runs are selected. A run stays selected through sorting, and is dropped
 * once the filters exclude it, so a bulk action never touches a filtered-out run.
 */
export function useRunSelection(matchingIds: ReadonlySet<string>) {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set());

  // Adjusted during render so a stale selection is never shown or acted on.
  if ([...selected].some((id) => !matchingIds.has(id))) {
    setSelected(new Set([...selected].filter((id) => matchingIds.has(id))));
  }

  function setRunSelected(id: string, isSelected: boolean) {
    setSelected((current) => {
      const next = new Set(current);
      if (isSelected) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  return {
    selected,
    setRunSelected,
    selectAll: (ids: string[]) => setSelected(new Set(ids)),
    clear: () => setSelected(new Set()),
  };
}
