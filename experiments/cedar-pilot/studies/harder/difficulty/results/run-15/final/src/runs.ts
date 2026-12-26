export type RunStatus = "succeeded" | "failed" | "running";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601 timestamp. */
  startedAt: string;
  /** For a running run, the time elapsed so far. */
  durationSeconds: number;
  /** For a running run, the cost accrued so far. */
  costUsd: number;
  summary: string;
}

/** Made-up data, newest first. */
export const runs: Run[] = [
  {
    id: "run-106",
    name: "Ticket triage",
    status: "running",
    startedAt: "2026-12-26T09:42:00Z",
    durationSeconds: 195,
    costUsd: 0.18,
    summary: "Sorting new support tickets by urgency, with 41 of 120 done so far.",
  },
  {
    id: "run-105",
    name: "Lead scoring",
    status: "succeeded",
    startedAt: "2026-12-26T08:15:00Z",
    durationSeconds: 488,
    costUsd: 1.27,
    summary: "Scored 2,310 leads and flagged 86 for follow-up.",
  },
  {
    id: "run-104",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-26T06:00:00Z",
    durationSeconds: 42,
    costUsd: 0.03,
    summary: "Stopped before exporting any invoices because the accounting system rejected the sign-in.",
  },
  {
    id: "run-103",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2026-12-26T02:00:00Z",
    durationSeconds: 754,
    costUsd: 0.64,
    summary: "Synced 18,402 customer records with no conflicts.",
  },
  {
    id: "run-102",
    name: "Data backfill",
    status: "succeeded",
    startedAt: "2026-12-25T22:30:00Z",
    durationSeconds: 3849,
    costUsd: 12.9,
    summary: "Backfilled 90 days of order history, about 1.2 million rows.",
  },
  {
    id: "run-101",
    name: "Weekly digest",
    status: "failed",
    startedAt: "2026-12-21T07:00:00Z",
    durationSeconds: 126,
    costUsd: 0.21,
    summary: "Built the digest but did not send it because the email service timed out.",
  },
];
