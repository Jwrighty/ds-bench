export type RunStatus = "succeeded" | "failed" | "running" | "queued";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** Duration in seconds, or null if the run has not finished. */
  durationSeconds: number | null;
  /** Cost in whole cents (avoids floating-point rounding), or null if not yet known. */
  costCents: number | null;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  summary: string;
}

// In-memory sample data. There is no backend yet.
export const RUNS: Run[] = [
  {
    id: "run-1",
    name: "Nightly sync",
    status: "succeeded",
    durationSeconds: 7 * 60 + 42,
    costCents: 184,
    startedAt: "2026-12-31T02:00:00Z",
    summary:
      "Synced 12,480 customer records from the CRM. No conflicts were found and all changes were written successfully.",
  },
  {
    id: "run-2",
    name: "Invoice export",
    status: "failed",
    durationSeconds: 3 * 60 + 15,
    costCents: 61,
    startedAt: "2026-12-31T06:30:00Z",
    summary:
      "Export stopped at invoice 4,211 after the storage bucket rejected a write. The remaining invoices were not exported.",
  },
  {
    id: "run-3",
    name: "Lead scoring",
    status: "running",
    durationSeconds: null,
    costCents: null,
    startedAt: "2026-12-31T09:15:00Z",
    summary:
      "Scoring is in progress. About 60% of the leads in the queue have been scored so far.",
  },
  {
    id: "run-4",
    name: "Ticket triage",
    status: "succeeded",
    durationSeconds: 12 * 60 + 5,
    costCents: 342,
    startedAt: "2026-12-31T11:00:00Z",
    summary:
      "Classified 908 new support tickets and routed them to the right queues. Two tickets were flagged for manual review.",
  },
  {
    id: "run-5",
    name: "Data backfill",
    status: "failed",
    durationSeconds: 58 * 60 + 9,
    costCents: 1207,
    startedAt: "2026-12-30T22:45:00Z",
    summary:
      "Backfill ran out of memory while processing the 2025 events partition. It will need to be restarted with a smaller batch size.",
  },
  {
    id: "run-6",
    name: "Weekly digest",
    status: "queued",
    durationSeconds: null,
    costCents: null,
    startedAt: "2027-01-01T00:00:00Z",
    summary:
      "Waiting for the Sunday data refresh to finish before the digest can be generated.",
  },
];

const STATUS_LABELS: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
  queued: "Queued",
};

export function statusLabel(status: RunStatus): string {
  return STATUS_LABELS[status];
}

/** Formats seconds as e.g. "7m 42s" or "1h 02m". Returns an em dash when unknown. */
export function formatDuration(seconds: number | null): string {
  if (seconds === null) return "—";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, "0")}m`;
  return `${m}m ${String(s).padStart(2, "0")}s`;
}

const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Formats cents as e.g. "$1.84". Returns an em dash when unknown. */
export function formatCost(cents: number | null): string {
  if (cents === null) return "—";
  return currencyFormat.format(cents / 100);
}

const startedFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

/** Formats an ISO timestamp as e.g. "Dec 31, 2026, 2:00 AM UTC". */
export function formatStarted(iso: string): string {
  return `${startedFormat.format(new Date(iso))} UTC`;
}
