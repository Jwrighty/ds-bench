/** The runs, kept in memory. */
import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

import type { Environment, Run } from "./domain";
import { createObserveCorpus } from "./generator";
import type { RunSortField, RunsQuery, SortDir } from "./runs-query";

const PAGE_SIZE = 25;
let runs = createObserveCorpus().runs;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export const getRun = (id: string) => runs.find((run) => run.id === id);

export function applyRunTag({
  id,
  tag,
  op,
}: {
  id: string;
  tag: string;
  op: "add" | "remove";
}) {
  runs = runs.map((run) => {
    if (run.id !== id) return run;
    const tags = new Set(run.tags);
    if (op === "add") tags.add(tag);
    else tags.delete(tag);
    return { ...run, tags: Array.from(tags) };
  });
  listeners.forEach((listener) => listener());
}

/**
 * Add or remove one tag on many runs in a single update. Runs that already
 * are in the requested state keep their existing object, so nothing changes
 * for them.
 */
export function applyRunTags({
  ids,
  tag,
  op,
}: {
  ids: readonly string[];
  tag: string;
  op: "add" | "remove";
}) {
  const target = new Set(ids);
  runs = runs.map((run) => {
    if (!target.has(run.id)) return run;
    const tags = new Set(run.tags);
    const before = tags.size;
    if (op === "add") tags.add(tag);
    else tags.delete(tag);
    if (tags.size === before) return run;
    return { ...run, tags: Array.from(tags) };
  });
  listeners.forEach((listener) => listener());
}

/** The runs matching a query, a page at a time. */
export function useRuns(query: RunsQuery) {
  const all = useSyncExternalStore(subscribe, () => runs);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const showMore = useCallback(() => setLimit((n) => n + PAGE_SIZE), []);
  const matching = useMemo(() => {
    const from = query.from ? Date.parse(query.from) : null;
    const to = query.to ? Date.parse(query.to) : null;
    const filtered = all.filter((run) => {
      if (query.status && run.status !== query.status) return false;
      if (query.model && run.model !== query.model) return false;
      if (query.environment && run.environment !== query.environment)
        return false;
      const started = Date.parse(run.startedAt);
      if (from !== null && started < from) return false;
      if (to !== null && started > to) return false;
      return true;
    });
    return sortRuns(filtered, query.sortField, query.sortDir);
  }, [all, query]);

  return {
    runs: matching.slice(0, limit),
    hasMore: matching.length > limit,
    showMore,
  };
}

export function runsFacets() {
  const models = Array.from(new Set(runs.map((r) => r.model))).sort();
  const environments = Array.from(
    new Set(runs.map((r) => r.environment)),
  ).sort() as Environment[];
  return { models, environments, referenceTime: runs[0]!.startedAt };
}

function sortValue(run: Run, field: RunSortField): number | string {
  switch (field) {
    case "time":
      return Date.parse(run.startedAt);
    case "label":
      return run.label;
    case "model":
      return run.model;
    case "status":
      return run.status;
    case "tokens":
      return run.tokensIn + run.tokensOut;
    case "cost":
      return run.costUsd;
    case "latency":
      return run.durationMs ?? -1; // running runs sort as lowest latency
  }
}

function sortRuns(runs: Run[], field: RunSortField, dir: SortDir): Run[] {
  const factor = dir === "asc" ? 1 : -1;
  // Stable sort with id as a deterministic tie-breaker.
  return [...runs].sort((a, b) => {
    const av = sortValue(a, field);
    const bv = sortValue(b, field);
    let cmp: number;
    if (typeof av === "number" && typeof bv === "number") cmp = av - bv;
    else cmp = String(av).localeCompare(String(bv));
    if (cmp !== 0) return cmp * factor;
    return a.id.localeCompare(b.id) * factor;
  });
}
