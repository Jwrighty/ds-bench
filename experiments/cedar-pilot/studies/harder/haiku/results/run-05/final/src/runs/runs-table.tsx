import { useEffect, useRef, useState } from "react";

import {
  Button,
  Checkbox,
  Heading,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";

import { usePathname, useRouter, useSearchParams } from "../lib/navigation";
import { useRuns } from "../lib/runs-store";
import { RUN_COLUMNS } from "./runs-columns";
import { RunsSelectionBar } from "./runs-selection-bar";
import { TRACE_ORIGIN_ROW_STORAGE_KEY } from "./trace-transition";
import { useFlagRuns, useTagRun } from "./use-tag-run";
import { useRunsSearchParams } from "./use-runs-search-params";

export function RunsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { query, toggleSort, reset, hasActiveFilters } = useRunsSearchParams();
  const { runs, hasMore, showMore } = useRuns(query);
  const handleTag = useTagRun();
  const handleFlagRuns = useFlagRuns();

  // Selection is by run id. Only the runs on screen count: the bar, the
  // header checkbox, and "Flag selected" all look at `visibleSelectedIds`.
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const visibleSelectedIds = runs
    .filter((run) => selectedIds.has(run.id))
    .map((run) => run.id);
  const allVisibleSelected =
    runs.length > 0 && visibleSelectedIds.length === runs.length;

  function setRunSelected(id: string, selected: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (selected) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function setAllVisibleSelected(selected: boolean) {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const run of runs) {
        if (selected) next.add(run.id);
        else next.delete(run.id);
      }
      return next;
    });
  }

  function flagSelected() {
    handleFlagRuns(visibleSelectedIds);
    setSelectedIds(new Set());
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
        count={visibleSelectedIds.length}
        onFlag={flagSelected}
        onClear={() => setSelectedIds(new Set())}
      />
      <Table density="compact" aria-label="Runs">
        <thead>
          <TableRow>
            <TableHeaderCell scope="col" className="runs-select-cell">
              <Checkbox
                isSelected={allVisibleSelected}
                isIndeterminate={
                  visibleSelectedIds.length > 0 && !allVisibleSelected
                }
                isDisabled={runs.length === 0}
                onChange={(selected) => setAllVisibleSelected(selected)}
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
                    onClick={() => openRun(run.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        openRun(run.id);
                      }
                    }}
                  >
                    <TableCell
                      className="runs-select-cell"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        isSelected={selectedIds.has(run.id)}
                        onChange={(selected) => setRunSelected(run.id, selected)}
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
