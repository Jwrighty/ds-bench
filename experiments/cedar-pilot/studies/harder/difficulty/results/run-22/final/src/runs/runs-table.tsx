import { useEffect, useRef } from "react";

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
import { TRACE_ORIGIN_ROW_STORAGE_KEY } from "./trace-transition";
import { FLAG_TAG, useFlagRuns, useTagRun } from "./use-tag-run";
import { useRunSelection } from "./use-run-selection";
import { useRunsSearchParams } from "./use-runs-search-params";

export function RunsTable() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { query, toggleSort, reset, hasActiveFilters } = useRunsSearchParams();
  const { runs, matching, hasMore, showMore } = useRuns(query);
  const handleTag = useTagRun();
  const flagRuns = useFlagRuns();
  const { selected, setMany, clear } = useRunSelection(matching);
  const selectAllRef = useRef<HTMLInputElement | null>(null);
  const shownSelected = runs.filter((run) => selected.has(run.id)).length;
  const allShownSelected = runs.length > 0 && shownSelected === runs.length;

  // The action buttons disappear with the selection, so move focus somewhere
  // that still exists.
  function finishSelection() {
    clear();
    selectAllRef.current?.focus();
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
    <div className="runs-results">
      <div className="runs-selection-bar">
        {/* Always mounted so that changes to the count are announced. */}
        <span role="status">
          {selected.size > 0
            ? `${selected.size} ${selected.size === 1 ? "run" : "runs"} selected`
            : ""}
        </span>
        {selected.size > 0 ? (
          <>
            <Button
              size="sm"
              onPress={() => {
                flagRuns(selected);
                finishSelection();
              }}
            >
              Flag selected
            </Button>
            <Button variant="secondary" size="sm" onPress={finishSelection}>
              Clear selection
            </Button>
          </>
        ) : null}
      </div>

      <div className="runs-table-wrap" data-testid="runs-table">
        <Table density="compact" aria-label="Runs">
          <thead>
            <TableRow>
              <TableHeaderCell scope="col">
                <Checkbox
                  ref={selectAllRef}
                  isSelected={allShownSelected}
                  isIndeterminate={!allShownSelected && shownSelected > 0}
                  isDisabled={runs.length === 0}
                  onChange={(isSelected) =>
                    setMany(
                      runs.map((run) => run.id),
                      isSelected,
                    )
                  }
                >
                  <span className="sr-only">Select all runs</span>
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
            {runs.map((run) => (
              <TableRow
                key={run.id}
                isInteractive
                data-run-id={run.id}
                data-status={run.status}
                data-selected={selected.has(run.id) || undefined}
                tabIndex={0}
                role="link"
                aria-label={`Open trace for ${run.label}`}
                className="runs-row runs-row--enter"
                onClick={() => openRun(run.id)}
                onKeyDown={(e) => {
                  // Keys pressed on a control inside the row belong to it.
                  if (e.target !== e.currentTarget) return;
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openRun(run.id);
                  }
                }}
              >
                <TableCell onClick={(e) => e.stopPropagation()}>
                  <Checkbox
                    isSelected={selected.has(run.id)}
                    onChange={(isSelected) => setMany([run.id], isSelected)}
                  >
                    <span className="sr-only">
                      Select {run.label} ({run.id})
                    </span>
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
                      onClick={() => handleTag(run.id, FLAG_TAG, "add")}
                    >
                      + flag
                    </button>
                  </span>
                </TableCell>
              </TableRow>
            ))}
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
