export type RunStatus = "running" | "success" | "error" | "neutral";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  startedAt: string; // ISO 8601, UTC
  durationSeconds: number;
  costUsd: number;
  summary: string;
}

// In-memory sample data. There is no backend for this screen.
export const runs: Run[] = [
  {
    id: "run-1",
    name: "Nightly sync",
    status: "success",
    startedAt: "2027-01-01T02:00:00Z",
    durationSeconds: 252,
    costUsd: 1.24,
    summary: "Synced 18,240 customer records from the CRM without conflicts.",
  },
  {
    id: "run-2",
    name: "Invoice export",
    status: "success",
    startedAt: "2027-01-01T06:30:00Z",
    durationSeconds: 95,
    costUsd: 0.41,
    summary: "Exported 412 invoices to the accounting system as CSV.",
  },
  {
    id: "run-3",
    name: "Lead scoring",
    status: "running",
    startedAt: "2027-01-01T09:15:00Z",
    durationSeconds: 1863,
    costUsd: 3.87,
    summary: "Still scoring new leads; 2,100 of 3,000 have been processed so far.",
  },
  {
    id: "run-4",
    name: "Ticket triage",
    status: "error",
    startedAt: "2027-01-01T10:05:00Z",
    durationSeconds: 48,
    costUsd: 0.19,
    summary: "Failed on ticket 7731 because the attachment could not be read; the remaining tickets were not triaged.",
  },
  {
    id: "run-5",
    name: "Data backfill",
    status: "success",
    startedAt: "2026-12-31T22:40:00Z",
    durationSeconds: 3725,
    costUsd: 6.52,
    summary: "Backfilled 90 days of event history into the analytics warehouse.",
  },
  {
    id: "run-6",
    name: "Weekly digest",
    status: "neutral",
    startedAt: "2026-12-29T08:00:00Z",
    durationSeconds: 0,
    costUsd: 0,
    summary: "Cancelled before it started because the recipient list was empty.",
  },
];

const statusLabels: Record<RunStatus, string> = {
  running: "Running",
  success: "Succeeded",
  error: "Failed",
  neutral: "Cancelled",
};

export function statusLabel(status: RunStatus): string {
  return statusLabels[status];
}

// Fixed m:ss (or h:mm:ss) format so durations line up and compare easily.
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

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCost(costUsd: number): string {
  return currency.format(costUsd);
}

const startedFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function formatStartedAt(iso: string): string {
  return `${startedFormat.format(new Date(iso))} UTC`;
}
