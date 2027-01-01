export type RunStatus = "running" | "succeeded" | "failed" | "cancelled";

export type Run = {
  id: string;
  name: string;
  status: RunStatus;
  /** Duration in seconds (elapsed so far for running runs). */
  durationSeconds: number;
  /** Cost in US cents, so totals and comparisons stay exact. */
  costCents: number;
  startedAt: string; // ISO 8601, UTC
  summary: string;
};

export const RUNS: Run[] = [
  {
    id: "run-1001",
    name: "Nightly sync",
    status: "succeeded",
    durationSeconds: 12 * 60 + 4,
    costCents: 138,
    startedAt: "2026-12-31T02:00:00Z",
    summary:
      "Synced 14,203 customer records from the CRM. No errors were reported.",
  },
  {
    id: "run-1002",
    name: "Invoice export",
    status: "succeeded",
    durationSeconds: 3 * 60 + 41,
    costCents: 27,
    startedAt: "2026-12-31T06:30:00Z",
    summary:
      "Exported 512 invoices to the accounting bucket. All files passed checksum validation.",
  },
  {
    id: "run-1003",
    name: "Lead scoring",
    status: "running",
    durationSeconds: 8 * 60 + 15,
    costCents: 19,
    startedAt: "2026-12-31T09:45:00Z",
    summary:
      "Still scoring leads: 6,200 of 9,800 have been scored so far. No errors yet.",
  },
  {
    id: "run-1004",
    name: "Ticket triage",
    status: "failed",
    durationSeconds: 1 * 60 + 52,
    costCents: 4,
    startedAt: "2026-12-31T11:10:00Z",
    summary:
      "Stopped on ticket 4471 because the classifier returned an unknown label. The remaining tickets stayed in the queue.",
  },
  {
    id: "run-1005",
    name: "Data backfill",
    status: "cancelled",
    durationSeconds: 27 * 60 + 10,
    costCents: 211,
    startedAt: "2026-12-30T22:15:00Z",
    summary:
      "Cancelled by an operator after 27 minutes. About 40% of the historical records had been backfilled.",
  },
  {
    id: "run-1006",
    name: "Weekly digest",
    status: "succeeded",
    durationSeconds: 58,
    costCents: 9,
    startedAt: "2026-12-29T08:00:00Z",
    summary:
      "Built and sent the weekly digest to 1,340 subscribers. No bounces were recorded.",
  },
];

export const STATUS_LABEL: Record<RunStatus, string> = {
  running: "Running",
  succeeded: "Succeeded",
  failed: "Failed",
  cancelled: "Cancelled",
};

export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCost(cents: number): string {
  return currency.format(cents / 100);
}

const startedFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatStarted(iso: string): string {
  return `${startedFormat.format(new Date(iso))} UTC`;
}
