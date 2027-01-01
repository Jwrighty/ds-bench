export type RunStatus = "succeeded" | "failed" | "running" | "cancelled";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** Start time as an ISO 8601 UTC string. */
  startedAt: string;
  /** Duration in seconds. For a running run, the time elapsed so far. */
  durationSeconds: number;
  /** Cost in USD. */
  costUsd: number;
  summary: string;
}

// In-memory sample data. Timestamps are fixed so the screen is deterministic.
export const runs: Run[] = [
  {
    id: "run-1",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2026-12-31T02:00:00Z",
    durationSeconds: 754,
    costUsd: 0.42,
    summary:
      "Synced 12,480 customer records from the CRM into the warehouse with no errors.",
  },
  {
    id: "run-2",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-31T09:15:00Z",
    durationSeconds: 312,
    costUsd: 0.18,
    summary:
      "Stopped after 3 of 40 batches because the billing API kept timing out. The remaining batches were not exported.",
  },
  {
    id: "run-3",
    name: "Lead scoring",
    status: "running",
    startedAt: "2027-01-01T00:30:00Z",
    durationSeconds: 512,
    costUsd: 0.27,
    summary:
      "Still in progress. Scores have been calculated for about two thirds of the leads so far.",
  },
  {
    id: "run-4",
    name: "Ticket triage",
    status: "succeeded",
    startedAt: "2026-12-31T17:40:00Z",
    durationSeconds: 96,
    costUsd: 0.05,
    summary:
      "Labelled 84 new support tickets and routed 79 to queues. 5 were left for manual review because confidence was low.",
  },
  {
    id: "run-5",
    name: "Data backfill",
    status: "cancelled",
    startedAt: "2026-12-30T22:05:00Z",
    durationSeconds: 1830,
    costUsd: 1.36,
    summary:
      "Cancelled by an operator at 61% complete. Rows already written were kept; the remaining partitions were not processed.",
  },
  {
    id: "run-6",
    name: "Weekly digest",
    status: "succeeded",
    startedAt: "2026-12-29T07:00:00Z",
    durationSeconds: 47,
    costUsd: 0.09,
    summary: "Generated the weekly summary and sent it to 356 subscribers.",
  },
];

export const STATUS_LABELS: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
  cancelled: "Cancelled",
};

/** Formats seconds as "47s", "1m 36s", or "30m 30s" with fixed-width seconds. */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

/** Formats USD with two decimals so values line up when compared. */
export function formatCost(usd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(usd);
}

/** Formats an ISO timestamp in UTC so support sees the same time for everyone. */
export function formatStartedAt(iso: string): string {
  return (
    new Date(iso).toLocaleString("en-US", {
      timeZone: "UTC",
      dateStyle: "medium",
      timeStyle: "short",
    }) + " UTC"
  );
}
