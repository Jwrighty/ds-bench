export type RunStatus = "succeeded" | "failed" | "running";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** Elapsed time in seconds (for a running run, time elapsed so far). */
  durationSeconds: number;
  /** Cost in US cents, kept as an integer to avoid floating-point drift. */
  costCents: number;
  /** ISO 8601 timestamp, UTC. */
  startedAt: string;
  summary: string;
}

// In-memory sample data. There is no backend yet.
export const RUNS: Run[] = [
  {
    id: "run-001",
    name: "Nightly sync",
    status: "succeeded",
    durationSeconds: 14 * 60 + 32,
    costCents: 186,
    startedAt: "2026-12-31T02:00:00Z",
    summary: "Synced 12,408 customer records from the billing system with no conflicts.",
  },
  {
    id: "run-002",
    name: "Invoice export",
    status: "succeeded",
    durationSeconds: 3 * 60 + 5,
    costCents: 42,
    startedAt: "2026-12-31T06:30:00Z",
    summary: "Exported 318 invoices to the accounting bucket.",
  },
  {
    id: "run-003",
    name: "Lead scoring",
    status: "failed",
    durationSeconds: 22 * 60 + 47,
    costCents: 310,
    startedAt: "2026-12-31T09:15:00Z",
    summary:
      "Failed on batch 14 of 20 when the scoring model timed out. The remaining leads were not scored.",
  },
  {
    id: "run-004",
    name: "Ticket triage",
    status: "running",
    durationSeconds: 38 * 60 + 10,
    costCents: 96,
    startedAt: "2027-01-01T08:00:00Z",
    summary: "Still running. 612 tickets have been triaged so far.",
  },
  {
    id: "run-005",
    name: "Data backfill",
    status: "failed",
    durationSeconds: 67 * 60 + 44,
    costCents: 527,
    startedAt: "2026-12-30T22:00:00Z",
    summary:
      "Stopped after hitting the API rate limit. About 40% of the historical records were backfilled.",
  },
  {
    id: "run-006",
    name: "Weekly digest",
    status: "succeeded",
    durationSeconds: 60 + 48,
    costCents: 9,
    startedAt: "2026-12-28T07:00:00Z",
    summary: "Sent the weekly digest to 1,204 subscribers.",
  },
];

/** Formats seconds as h:mm:ss so every duration has the same shape and width. */
export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCost(costCents: number): string {
  return currency.format(costCents / 100);
}

const startedFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatStarted(iso: string): string {
  return `${startedFormat.format(new Date(iso))} UTC`;
}

export const STATUS_LABEL: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
};

export const STATUS_BADGE: Record<RunStatus, "success" | "error" | "running"> = {
  succeeded: "success",
  failed: "error",
  running: "running",
};
