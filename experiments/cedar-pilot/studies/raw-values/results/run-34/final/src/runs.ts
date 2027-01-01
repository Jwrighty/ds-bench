export type RunStatus = "running" | "success" | "error" | "neutral";

export type Run = {
  id: string;
  name: string;
  status: RunStatus;
  statusLabel: string;
  durationSeconds: number;
  costUsd: number;
  startedAt: string; // ISO 8601, UTC
  summary: string;
};

// In-memory sample data. No backend.
export const runs: Run[] = [
  {
    id: "nightly-sync",
    name: "Nightly sync",
    status: "success",
    statusLabel: "Succeeded",
    durationSeconds: 754,
    costUsd: 0.42,
    startedAt: "2026-12-31T02:00:00Z",
    summary:
      "Synced 12,480 customer records from the CRM overnight with no conflicts.",
  },
  {
    id: "invoice-export",
    name: "Invoice export",
    status: "error",
    statusLabel: "Failed",
    durationSeconds: 212,
    costUsd: 0.11,
    startedAt: "2026-12-31T09:15:00Z",
    summary:
      "Stopped after 38 invoices when the accounting API returned 503 errors, so the remaining invoices were not exported.",
  },
  {
    id: "lead-scoring",
    name: "Lead scoring",
    status: "running",
    statusLabel: "Running",
    durationSeconds: 610,
    costUsd: 1.27,
    startedAt: "2027-01-01T08:40:00Z",
    summary:
      "Still in progress. About 64% of the open leads have been scored so far.",
  },
  {
    id: "ticket-triage",
    name: "Ticket triage",
    status: "success",
    statusLabel: "Succeeded",
    durationSeconds: 96,
    costUsd: 0.08,
    startedAt: "2026-12-31T14:05:00Z",
    summary:
      "Categorised 214 new support tickets and routed 9 urgent ones to the on-call queue.",
  },
  {
    id: "data-backfill",
    name: "Data backfill",
    status: "neutral",
    statusLabel: "Cancelled",
    durationSeconds: 3725,
    costUsd: 2.64,
    startedAt: "2026-12-30T22:00:00Z",
    summary:
      "Cancelled by an operator after about an hour. 71% of the historical events had been backfilled.",
  },
  {
    id: "weekly-digest",
    name: "Weekly digest",
    status: "success",
    statusLabel: "Succeeded",
    durationSeconds: 41,
    costUsd: 0.03,
    startedAt: "2026-12-29T07:00:00Z",
    summary: "Sent the weekly summary email to 1,126 subscribers.",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

/** Fixed-width m:ss, or h:mm:ss at one hour and above, so durations line up and compare easily. */
export function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
}

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

export function formatCost(costUsd: number): string {
  return currency.format(costUsd);
}

export function formatStartedAt(iso: string): string {
  return new Date(iso).toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
