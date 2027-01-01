export type RunStatus = "success" | "error" | "running" | "neutral";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  statusLabel: string;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  durationSeconds: number;
  costUsd: number;
  summary: string;
}

// In-memory sample data. There is no backend yet.
export const RUNS: Run[] = [
  {
    id: "run-1",
    name: "Nightly sync",
    status: "success",
    statusLabel: "Succeeded",
    startedAt: "2027-01-01T02:00:00Z",
    durationSeconds: 1812,
    costUsd: 0.42,
    summary:
      "Synced all 14 source tables to the warehouse. No rows were rejected.",
  },
  {
    id: "run-2",
    name: "Lead scoring",
    status: "running",
    statusLabel: "Running",
    startedAt: "2027-01-01T08:15:00Z",
    durationSeconds: 614,
    costUsd: 0.07,
    summary:
      "Scoring is still in progress for the morning batch. It has processed about 60% of leads so far.",
  },
  {
    id: "run-3",
    name: "Invoice export",
    status: "success",
    statusLabel: "Succeeded",
    startedAt: "2026-12-31T18:30:00Z",
    durationSeconds: 754,
    costUsd: 0.18,
    summary:
      "Exported 1,208 invoices to the accounting bucket. Totals matched the ledger.",
  },
  {
    id: "run-4",
    name: "Ticket triage",
    status: "error",
    statusLabel: "Failed",
    startedAt: "2026-12-31T22:05:00Z",
    durationSeconds: 96,
    costUsd: 0.03,
    summary:
      "Stopped early when the classification service returned HTTP 503 for three batches in a row.",
  },
  {
    id: "run-5",
    name: "Data backfill",
    status: "error",
    statusLabel: "Failed",
    startedAt: "2026-12-30T09:40:00Z",
    durationSeconds: 7265,
    costUsd: 3.87,
    summary:
      "Backfilled 80% of the 2025 events before a schema mismatch on the orders table stopped the job.",
  },
  {
    id: "run-6",
    name: "Weekly digest",
    status: "neutral",
    statusLabel: "Cancelled",
    startedAt: "2026-12-28T07:00:00Z",
    durationSeconds: 41,
    costUsd: 0.01,
    summary:
      "Cancelled by an operator before sending. No emails were delivered.",
  },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const startedFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

/** Fixed-width `m:ss`, or `h:mm:ss` from one hour up, so the column lines up. */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
}

export function formatCost(usd: number): string {
  return currency.format(usd);
}

export function formatStarted(iso: string): string {
  return `${startedFormat.format(new Date(iso))} UTC`;
}
