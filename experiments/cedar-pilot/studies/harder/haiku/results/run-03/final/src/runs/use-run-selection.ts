import { useCallback, useState } from "react";

import type { RunsQuery } from "../lib/runs-query";

interface SelectionState {
  /** The query the selection was made under. */
  scope: RunsQuery;
  ids: ReadonlySet<string>;
}

/**
 * Which runs are selected on the runs screen. A selection lasts only while the
 * query (filters and sort) stays the same, so it never refers to runs that
 * have scrolled off or been filtered out.
 */
export function useRunSelection(query: RunsQuery) {
  const [state, setState] = useState<SelectionState>(() => ({
    scope: query,
    ids: new Set(),
  }));

  const update = useCallback(
    (change: (prev: ReadonlySet<string>) => Set<string>) => {
      setState((prev) => ({
        scope: query,
        ids: change(prev.scope === query ? prev.ids : new Set()),
      }));
    },
    [query],
  );

  const selected: ReadonlySet<string> =
    state.scope === query ? state.ids : new Set();

  const setOne = useCallback(
    (id: string, on: boolean) =>
      update((prev) => {
        const next = new Set(prev);
        if (on) next.add(id);
        else next.delete(id);
        return next;
      }),
    [update],
  );

  const setMany = useCallback(
    (ids: string[], on: boolean) =>
      update((prev) => (on ? new Set([...prev, ...ids]) : new Set())),
    [update],
  );

  const clear = useCallback(() => update(() => new Set()), [update]);

  return { selected, setOne, setMany, clear };
}
