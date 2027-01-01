export type RunStatus = "succeeded" | "failed" | "running" | "cancelled";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  /** Elapsed time in seconds (for a running run, time so far). */
  durationSeconds: number;
  costUsd: number;
  summary: string;
}

/** Made-up data kept in memory. Newest first. */
export const runs: Run[] = [
  {
    id: "run-6",
    name: "Weekly digest",
    status: "succeeded",
    startedAt: "2027-01-01T07:00:00Z",
    durationSeconds: 184,
    costUsd: 0.27,
    summary: "Compiled and sent the weekly digest to 1,240 subscribers with no delivery errors.",
  },
  {
    id: "run-5",
    name: "Lead scoring",
    status: "running",
    startedAt: "2027-01-01T06:30:00Z",
    durationSeconds: 2035,
    costUsd: 0.96,
    summary: "Scoring is still in progress. About 6,200 of 9,800 leads have been scored so far.",
  },
  {
    id: "run-4",
    name: "Ticket triage",
    status: "failed",
    startedAt: "2026-12-31T16:45:00Z",
    durationSeconds: 412,
    costUsd: 0.58,
    summary: "Stopped after the helpdesk API returned repeated 429 rate-limit responses. 38 tickets were left unclassified.",
  },
  {
    id: "run-3",
    name: "Data backfill",
    status: "cancelled",
    startedAt: "2026-12-31T12:10:00Z",
    durationSeconds: 1508,
    costUsd: 2.14,
    summary: "Cancelled by an operator at 41% complete. Records already written were kept; the rest were not processed.",
  },
  {
    id: "run-2",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-31T09:15:00Z",
    durationSeconds: 96,
    costUsd: 0.11,
    summary: "The billing API returned a 503 on page 3 of 7. No partial file was published.",
  },
  {
    id: "run-1",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2026-12-31T02:00:00Z",
    durationSeconds: 754,
    costUsd: 1.82,
    summary: "Synced 12,480 customer records from the CRM. Completed without errors.",
  },
];

const STATUS_LABELS: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
  cancelled: "Cancelled",
};

export function statusLabel(status: RunStatus): string {
  return STATUS_LABELS[status];
}

/** Maps a run status onto the Cedar Badge status variants. */
export function statusBadgeVariant(
  status: RunStatus,
): "success" | "error" | "running" | "neutral" {
  switch (status) {
    case "succeeded":
      return "success";
    case "failed":
      return "error";
    case "running":
      return "running";
    case "cancelled":
      return "neutral";
  }
}

/** Fixed-width-friendly duration, e.g. "3m 04s" or "1h 02m". */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m`;
  }
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCost(costUsd: number): string {
  return currency.format(costUsd);
}

export function formatStartedAt(iso: string): string {
  return `${new Date(iso).toLocaleString("en-US", {
    timeZone: "UTC",
    dateStyle: "medium",
    timeStyle: "short",
  })} UTC`;
}
