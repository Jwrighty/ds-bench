export type RunStatus = "succeeded" | "failed" | "running" | "cancelled";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  /** Elapsed seconds. For a running run, this is the time elapsed so far. */
  durationSeconds: number;
  costUsd: number;
  summary: string;
}

/** In-memory sample data. There is no backend. */
export const RUNS: Run[] = [
  {
    id: "run_001",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2026-12-31T02:00:00Z",
    durationSeconds: 754,
    costUsd: 1.28,
    summary:
      "Synced 12,408 customer records from the CRM overnight with no errors.",
  },
  {
    id: "run_002",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-31T06:15:00Z",
    durationSeconds: 212,
    costUsd: 0.37,
    summary:
      "Stopped after about three minutes when the billing API returned repeated timeouts. 418 of 1,020 invoices were written before it stopped.",
  },
  {
    id: "run_003",
    name: "Lead scoring",
    status: "running",
    startedAt: "2027-01-01T00:30:00Z",
    durationSeconds: 1340,
    costUsd: 0.92,
    summary:
      "Still scoring leads. Cost and duration are the totals so far, not final values.",
  },
  {
    id: "run_004",
    name: "Ticket triage",
    status: "succeeded",
    startedAt: "2026-12-31T18:45:00Z",
    durationSeconds: 96,
    costUsd: 0.08,
    summary: "Labelled 212 new support tickets and routed them to their queues.",
  },
  {
    id: "run_005",
    name: "Data backfill",
    status: "cancelled",
    startedAt: "2026-12-30T11:10:00Z",
    durationSeconds: 1843,
    costUsd: 2.64,
    summary:
      "Cancelled by an operator at about 63% complete. Partitions already written were kept, and the rest were not rewritten.",
  },
  {
    id: "run_006",
    name: "Weekly digest",
    status: "succeeded",
    startedAt: "2026-12-29T08:00:00Z",
    durationSeconds: 47,
    costUsd: 0.05,
    summary: "Built and sent the weekly summary email to 3,150 subscribers.",
  },
];

export const STATUS_LABELS: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
  cancelled: "Cancelled",
};

/** Maps each run status to a Cedar Badge status colour. */
export const STATUS_BADGE: Record<
  RunStatus,
  "success" | "error" | "running" | "neutral"
> = {
  succeeded: "success",
  failed: "error",
  running: "running",
  cancelled: "neutral",
};

/** Formats seconds as "47s", "12m 34s" or "1h 05m". */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.round(totalSeconds);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ${String(seconds % 60).padStart(2, "0")}s`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ${String(minutes % 60).padStart(2, "0")}m`;
}

/** Formats a USD amount with a fixed two-decimal width. */
export function formatCost(usd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(usd);
}

/** Formats an ISO timestamp as a UTC date and time. */
export function formatStartedAt(iso: string): string {
  const formatted = new Date(iso).toLocaleString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "short",
  });
  return `${formatted} UTC`;
}
