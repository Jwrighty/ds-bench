export type RunStatus = "succeeded" | "failed" | "running";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  durationSeconds: number;
  costUsd: number;
  summary: string;
}

// In-memory sample data. There is no backend for this screen yet.
export const runs: Run[] = [
  {
    id: "run-nightly-sync",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2027-01-01T02:00:00Z",
    durationSeconds: 252,
    costUsd: 0.38,
    summary:
      "Synced 14,203 customer records from the CRM overnight and finished without errors.",
  },
  {
    id: "run-invoice-export",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-31T18:30:00Z",
    durationSeconds: 107,
    costUsd: 0.12,
    summary:
      "Stopped at the upload step after a storage timeout. Invoices generated before the failure were kept; the rest were not exported.",
  },
  {
    id: "run-lead-scoring",
    name: "Lead scoring",
    status: "running",
    startedAt: "2027-01-01T08:15:00Z",
    durationSeconds: 725,
    costUsd: 0.21,
    summary: "Still running. Scored 6,120 of 9,400 leads so far.",
  },
  {
    id: "run-ticket-triage",
    name: "Ticket triage",
    status: "succeeded",
    startedAt: "2026-12-31T22:05:00Z",
    durationSeconds: 38,
    costUsd: 0.04,
    summary:
      "Labelled 312 new support tickets and routed them to their queues. No errors.",
  },
  {
    id: "run-data-backfill",
    name: "Data backfill",
    status: "failed",
    startedAt: "2026-12-30T09:40:00Z",
    durationSeconds: 4350,
    costUsd: 4.87,
    summary:
      "Failed partway through backfilling the orders table after a schema mismatch in one batch. Retries were skipped because the error was not transient.",
  },
  {
    id: "run-weekly-digest",
    name: "Weekly digest",
    status: "succeeded",
    startedAt: "2026-12-29T07:00:00Z",
    durationSeconds: 123,
    costUsd: 0.29,
    summary: "Compiled and sent the weekly digest to 48 recipients.",
  },
];

const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Formats seconds as m:ss, or h:mm:ss once a run passes an hour. */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (value: number) => String(value).padStart(2, "0");

  return hours > 0
    ? `${hours}:${pad(minutes)}:${pad(seconds)}`
    : `${minutes}:${pad(seconds)}`;
}

/** Formats a USD amount with two decimals so costs line up in a column. */
export function formatCost(costUsd: number): string {
  return currencyFormat.format(costUsd);
}

/** Formats a UTC timestamp for display, always labelled as UTC. */
export function formatStartedAt(isoTimestamp: string): string {
  const formatted = new Date(isoTimestamp).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  });
  return `${formatted} UTC`;
}

export const statusLabels: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
};
