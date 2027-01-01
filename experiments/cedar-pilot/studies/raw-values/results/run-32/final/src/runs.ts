export type RunStatus = "success" | "running" | "error" | "cancelled";

export type Run = {
  id: string;
  name: string;
  status: RunStatus;
  /** Duration in seconds. */
  durationSeconds: number;
  /** Cost in US dollars. */
  costUsd: number;
  /** ISO 8601 timestamp (UTC) of when the run started. */
  startedAt: string;
  summary: string;
};

export const runs: Run[] = [
  {
    id: "nightly-sync",
    name: "Nightly sync",
    status: "success",
    durationSeconds: 252,
    costUsd: 0.84,
    startedAt: "2027-01-01T02:00:00Z",
    summary: "Synced 18,240 CRM records to the warehouse with no errors.",
  },
  {
    id: "invoice-export",
    name: "Invoice export",
    status: "success",
    durationSeconds: 97,
    costUsd: 0.21,
    startedAt: "2027-01-01T06:30:00Z",
    summary: "Exported 412 invoices from the billing system as CSV files.",
  },
  {
    id: "lead-scoring",
    name: "Lead scoring",
    status: "running",
    durationSeconds: 734,
    costUsd: 0.46,
    startedAt: "2027-01-01T08:15:00Z",
    summary: "Still scoring new leads; about 60% of the batch has been processed.",
  },
  {
    id: "ticket-triage",
    name: "Ticket triage",
    status: "error",
    durationSeconds: 48,
    costUsd: 0.09,
    startedAt: "2027-01-01T09:05:00Z",
    summary: "Failed after three retries because the ticketing API returned 503 errors.",
  },
  {
    id: "data-backfill",
    name: "Data backfill",
    status: "cancelled",
    durationSeconds: 2180,
    costUsd: 3.72,
    startedAt: "2026-12-31T22:40:00Z",
    summary: "Cancelled by an operator at 74% complete; completed partitions were kept.",
  },
  {
    id: "weekly-digest",
    name: "Weekly digest",
    status: "success",
    durationSeconds: 125,
    costUsd: 0.33,
    startedAt: "2026-12-31T07:00:00Z",
    summary: "Generated and sent the weekly digest to 950 subscribers.",
  },
];

const statusLabels: Record<RunStatus, string> = {
  success: "Succeeded",
  running: "Running",
  error: "Failed",
  cancelled: "Cancelled",
};

export function statusLabel(status: RunStatus): string {
  return statusLabels[status];
}

/** Formats seconds as m:ss (or h:mm:ss), so values line up when compared. */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const ss = String(seconds).padStart(2, "0");
  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${ss}`;
  }
  return `${minutes}:${ss}`;
}

export function formatCost(costUsd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(costUsd);
}

export function formatStartedAt(iso: string): string {
  const formatted = new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  return `${formatted} UTC`;
}
