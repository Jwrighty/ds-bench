export type RunStatus = "Succeeded" | "Failed" | "Running";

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

// In-memory sample data. There is no backend for this screen.
export const runs: Run[] = [
  {
    id: "nightly-sync",
    name: "Nightly sync",
    status: "Succeeded",
    startedAt: "2026-12-31T02:00:00Z",
    durationSeconds: 1385,
    costUsd: 0.42,
    summary: "Synced 12,480 customer records from the CRM with no conflicts.",
  },
  {
    id: "invoice-export",
    name: "Invoice export",
    status: "Succeeded",
    startedAt: "2026-12-31T06:30:00Z",
    durationSeconds: 512,
    costUsd: 0.18,
    summary: "Exported 964 invoices to the accounting bucket; every file passed its checksum.",
  },
  {
    id: "lead-scoring",
    name: "Lead scoring",
    status: "Failed",
    startedAt: "2026-12-31T09:15:00Z",
    durationSeconds: 2047,
    costUsd: 0.87,
    summary: "Stopped when the scoring model timed out on batch 14 of 20. Leads from earlier batches were saved.",
  },
  {
    id: "ticket-triage",
    name: "Ticket triage",
    status: "Succeeded",
    startedAt: "2026-12-31T11:00:00Z",
    durationSeconds: 96,
    costUsd: 0.05,
    summary: "Triaged 231 new support tickets and assigned a priority to each.",
  },
  {
    id: "data-backfill",
    name: "Data backfill",
    status: "Running",
    startedAt: "2027-01-01T00:20:00Z",
    durationSeconds: null,
    costUsd: 2.31,
    summary: "Still running: about 61% of historical events have been reprocessed so far.",
  },
  {
    id: "weekly-digest",
    name: "Weekly digest",
    status: "Succeeded",
    startedAt: "2026-12-28T08:00:00Z",
    durationSeconds: 64,
    costUsd: 0.03,
    summary: "Built the weekly summary and emailed it to 146 subscribers.",
  },
];

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const startFormatter = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

/** Formats seconds as "1h 04m 05s", "4m 12s" or "38s". Zero-pads the smaller units. */
export function formatDuration(totalSeconds: number | null): string {
  if (totalSeconds === null) return "—";
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
  }
  return `${seconds}s`;
}

export function formatCost(costUsd: number): string {
  return currencyFormatter.format(costUsd);
}

export function formatStart(iso: string): string {
  return `${startFormatter.format(new Date(iso))} UTC`;
}
