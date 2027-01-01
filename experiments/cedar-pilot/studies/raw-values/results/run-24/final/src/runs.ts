export type RunStatus = "succeeded" | "failed" | "running" | "cancelled";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  durationSeconds: number;
  costCents: number;
  summary: string;
}

/** In-memory sample data. No backend. */
export const RUNS: Run[] = [
  {
    id: "nightly-sync",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2026-12-31T02:00:00Z",
    durationSeconds: 734,
    costCents: 124,
    summary: "Synced 18,402 customer records from the billing system with no errors.",
  },
  {
    id: "invoice-export",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-31T09:15:00Z",
    durationSeconds: 312,
    costCents: 47,
    summary:
      "Exported 1,204 invoices, then stopped when the PDF renderer timed out on invoice 1,205. Rerunning will resume from that invoice.",
  },
  {
    id: "lead-scoring",
    name: "Lead scoring",
    status: "succeeded",
    startedAt: "2026-12-31T12:30:00Z",
    durationSeconds: 2865,
    costCents: 412,
    summary: "Scored 9,871 new leads with the current model; 212 leads failed validation and were skipped.",
  },
  {
    id: "ticket-triage",
    name: "Ticket triage",
    status: "running",
    startedAt: "2026-12-31T16:00:00Z",
    durationSeconds: 1080,
    costCents: 96,
    summary: "Still running: 640 of 900 open tickets have been classified so far.",
  },
  {
    id: "data-backfill",
    name: "Data backfill",
    status: "cancelled",
    startedAt: "2026-12-30T22:45:00Z",
    durationSeconds: 3960,
    costCents: 1873,
    summary:
      "An operator cancelled the run after 66 minutes. About 41% of the 2025 event history had been backfilled when it stopped.",
  },
  {
    id: "weekly-digest",
    name: "Weekly digest",
    status: "succeeded",
    startedAt: "2026-12-28T07:00:00Z",
    durationSeconds: 58,
    costCents: 9,
    summary: "Sent the weekly digest to 3,316 subscribers.",
  },
];

export const STATUS_LABELS: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
  cancelled: "Cancelled",
};

const pad2 = (n: number) => String(n).padStart(2, "0");

/** Formats seconds as m:ss, or h:mm:ss at one hour and above, so digits line up when right-aligned. */
export function formatDuration(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return hours > 0
    ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
    : `${minutes}:${pad2(seconds)}`;
}

const currencyFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCost(cents: number): string {
  return currencyFormat.format(cents / 100);
}

const startedFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatStartedAt(iso: string): string {
  return `${startedFormat.format(new Date(iso))} UTC`;
}
