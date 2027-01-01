export type RunStatus = "succeeded" | "failed" | "running";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  /** Null while the run is still in progress. */
  durationSeconds: number | null;
  costUsd: number;
  summary: string;
}

// In-memory sample data. No backend.
export const runs: Run[] = [
  {
    id: "run-001",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2026-12-31T02:00:00Z",
    durationSeconds: 754,
    costUsd: 0.42,
    summary:
      "Synced 14,820 customer records from the CRM overnight with no errors.",
  },
  {
    id: "run-002",
    name: "Invoice export",
    status: "succeeded",
    startedAt: "2026-12-31T06:30:00Z",
    durationSeconds: 128,
    costUsd: 0.07,
    summary:
      "Exported 312 invoices to the accounting system. One invoice was skipped because its currency code was missing.",
  },
  {
    id: "run-003",
    name: "Lead scoring",
    status: "running",
    startedAt: "2027-01-01T08:15:00Z",
    durationSeconds: null,
    costUsd: 1.18,
    summary:
      "Scoring 2,406 new leads. The run is still in progress, so the cost shown is the amount accrued so far.",
  },
  {
    id: "run-004",
    name: "Ticket triage",
    status: "failed",
    startedAt: "2026-12-31T14:45:00Z",
    durationSeconds: 183,
    costUsd: 0.96,
    summary:
      "Failed after three minutes when the classification service returned HTTP 503 on repeated retries. 41 tickets were left unlabelled.",
  },
  {
    id: "run-005",
    name: "Data backfill",
    status: "succeeded",
    startedAt: "2026-12-30T22:00:00Z",
    durationSeconds: 5412,
    costUsd: 3.6,
    summary:
      "Backfilled two years of event data into the analytics warehouse, finishing with zero errors.",
  },
  {
    id: "run-006",
    name: "Weekly digest",
    status: "succeeded",
    startedAt: "2026-12-28T09:00:00Z",
    durationSeconds: 61,
    costUsd: 0.05,
    summary: "Generated and sent the weekly digest to 1,180 subscribers.",
  },
];

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCost(usd: number): string {
  return currency.format(usd);
}

/** Formats seconds as "45s", "12m 04s" or "1h 30m". */
export function formatDuration(seconds: number | null): string {
  if (seconds === null) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  if (m > 0) return `${m}m ${String(s).padStart(2, "0")}s`;
  return `${s}s`;
}

export function formatStartedAt(iso: string): string {
  const date = new Date(iso).toLocaleString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return `${date} UTC`;
}

export const statusLabels: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
};

export const statusBadgeVariant: Record<
  RunStatus,
  "success" | "error" | "running"
> = {
  succeeded: "success",
  failed: "error",
  running: "running",
};
