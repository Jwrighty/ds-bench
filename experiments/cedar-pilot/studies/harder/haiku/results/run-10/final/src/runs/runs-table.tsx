import { useEffect, useMemo, useRef, useState } from "react";

import {
  Button,
  Checkbox,
  Heading,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
  useToast,
} from "@jwrighty/cedar-react";

import { usePathname, useRouter, useSearchParams } from "../lib/navigation";
import { applyRunTags, useRuns } from "../lib/runs-store";
import { RUN_COLUMNS } from "./runs-columns";
import { RunsSelectionBar } from "./runs-selection-bar";
import { TRACE_ORIGIN_ROW_STORAGE_KEY } from "./trace-transition";
import { useTagRun } from "./use-tag-run";
import { useRunsSearchParams } from "./use-runs-search-params";

const FLAG_TAG = "flagged";

export function RunsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { query, toggleSort, reset, hasActiveFilters } = useRunsSearchParams();
  const { runs, hasMore, showMore } = useRuns(query);
  const handleTag = useTagRun();
  const toast = useToast();

  // Selected run ids. Only the runs on screen count: the bar, select-all and
  // "Flag selected" all work from `selectedRuns`, so a run hidden by a filter
  // is never flagged by accident.
  const [selected, setSelected] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const selectedRuns = useMemo(
    () => runs.filter((run) => selected.has(run.id)),
    [runs, selected],
  );
  const allOnScreenSelected =
    runs.length > 0 && selectedRuns.length === runs.length;
  const someOnScreenSelected =
    selectedRuns.length > 0 && !allOnScreenSelected;

  function setRunSelected(id: string, isSelected: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (isSelected) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function setAllOnScreenSelected(isSelected: boolean) {
    setSelected((prev) => {
      const next = new Set(prev);
      for (const run of runs) {
        if (isSelected) next.add(run.id);
        else next.delete(run.id);
      }
      return next;
    });
  }

  function clearSelection() {
    setSelected(new Set());
  }

  function flagSelected() {
    const ids = selectedRuns.map((run) => run.id);
    const newlyFlagged = selectedRuns.filter(
      (run) => !run.tags.includes(FLAG_TAG),
    ).length;
    applyRunTags({ ids, tag: FLAG_TAG, op: "add" });
    toast.success({
      title:
        newlyFlagged === 0
          ? "Selected runs were already flagged"
          : `Flagged ${newlyFlagged} ${newlyFlagged === 1 ? "run" : "runs"}`,
    });
    clearSelection();
  }

  useEffect(() => {
    if (pathname !== "/runs") return;

    const runId = window.sessionStorage.getItem(TRACE_ORIGIN_ROW_STORAGE_KEY);
    if (!runId) return;

    window.sessionStorage.removeItem(TRACE_ORIGIN_ROW_STORAGE_KEY);
    window.requestAnimationFrame(() => {
      document
        .querySelector<HTMLElement>(`[data-run-id="${cssEscape(runId)}"]`)
        ?.focus();
    });
  }, [pathname, runs.length]);

  // Infinite-scroll sentinel.
  const sentinelRef = useRef<HTMLTableRowElement | null>(null);
  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) showMore();
      },
      { rootMargin: "240px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [showMore, hasMore, runs.length]);

  function openRun(id: string) {
    // Remember the origin row so focus can be restored to it when the overlay
    // closes; the overlay itself is the intercepting `/runs/[id]` modal route.
    window.sessionStorage.setItem(TRACE_ORIGIN_ROW_STORAGE_KEY, id);
    router.push(traceHref(id, searchParams));
  }

  return (
    <div className="runs-table-wrap" data-testid="runs-table">
      <RunsSelectionBar
        count={selectedRuns.length}
        onFlag={flagSelected}
        onClear={clearSelection}
      />
      <Table density="compact" aria-label="Runs">
        <thead>
          <TableRow>
            <TableHeaderCell scope="col">
              <Checkbox
                isSelected={allOnScreenSelected}
                isIndeterminate={someOnScreenSelected}
                onChange={setAllOnScreenSelected}
              >
                <span className="sr-only">Select all runs on screen</span>
              </Checkbox>
            </TableHeaderCell>
            {RUN_COLUMNS.map((col) => {
              const active = query.sortField === col.id;
              return (
                <TableHeaderCell
                  key={col.id}
                  scope="col"
                  isNumeric={col.isNumeric}
                  align={col.isNumeric ? "end" : "start"}
                  aria-sort={
                    active
                      ? query.sortDir === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                >
                  <button
                    type="button"
                    className="runs-sort-button"
                    data-active={active || undefined}
                    onClick={() => toggleSort(col.id)}
                  >
                    {col.header}
                    <span aria-hidden="true" className="runs-sort-indicator">
                      {active ? (query.sortDir === "asc" ? "↑" : "↓") : ""}
                    </span>
                  </button>
                </TableHeaderCell>
              );
            })}
            <TableHeaderCell scope="col">Tags</TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {runs.map((run) => {
                return (
                  <TableRow
                    key={run.id}
                    isInteractive
                    data-run-id={run.id}
                    data-status={run.status}
                    tabIndex={0}
                    role="link"
                    aria-label={`Open trace for ${run.label}`}
                    className="runs-row runs-row--enter"
                    data-selected={selected.has(run.id) || undefined}
                    onClick={() => openRun(run.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openRun(run.id);
                      }
                    }}
                  >
                    <TableCell
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        isSelected={selected.has(run.id)}
                        onChange={(isSelected) =>
                          setRunSelected(run.id, isSelected)
                        }
                      >
                        <span className="sr-only">Select {run.label}</span>
                      </Checkbox>
                    </TableCell>
                    {RUN_COLUMNS.map((col) => (
                      <TableCell
                        key={col.id}
                        isNumeric={col.isNumeric}
                        align={col.isNumeric ? "end" : "start"}
                      >
                        {col.id === "label" ? (
                          <span className="runs-row-identity">
                            <span className="runs-row-identity__label">
                              {run.label}
                            </span>
                            <span className="runs-row-identity__meta">
                              {run.id} · {run.model} · {run.status}
                            </span>
                          </span>
                        ) : (
                          col.cell(run)
                        )}
                      </TableCell>
                    ))}
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <span
                        className="runs-tags"
                        data-testid={`run-tags-${run.id}`}
                      >
                        {run.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            className="runs-tag"
                            onClick={() => handleTag(run.id, tag, "remove")}
                          >
                            {tag} ×
                          </button>
                        ))}
                        <button
                          type="button"
                          className="runs-tag runs-tag--add"
                          data-testid={`run-tag-add-${run.id}`}
                          onClick={() => handleTag(run.id, "flagged", "add")}
                        >
                          + flag
                        </button>
                      </span>
                    </TableCell>
                  </TableRow>
                );
              })}
          {hasMore ? <tr ref={sentinelRef} aria-hidden="true" /> : null}
        </tbody>
      </Table>

      {runs.length === 0 ? (
        <div className="runs-empty" data-testid="runs-empty" role="status">
          <Heading level={2} size="sm">
            No runs match these filters
          </Heading>
          <Text tone="muted">
            Try widening the time range or clearing a filter to see more
            activity.
          </Text>
          {hasActiveFilters ? (
            <Button variant="secondary" onPress={reset}>
              Reset filters
            </Button>
          ) : null}
        </div>
      ) : null}

    </div>
  );
}

function cssEscape(value: string) {
  if (typeof CSS !== "undefined" && CSS.escape) {
    return CSS.escape(value);
  }

  return value.replace(/"/g, '\\"');
}

function traceHref(id: string, searchParams: { toString(): string }) {
  const queryString = searchParams.toString();
  return `/runs/${id}${queryString ? `?${queryString}` : ""}`;
}
