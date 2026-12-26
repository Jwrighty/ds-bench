export type RunStatus = "succeeded" | "failed" | "running";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** For a running run, the time elapsed so far. */
  durationSeconds: number;
  /** For a running run, the cost so far. */
  costUsd: number;
  /** ISO 8601, UTC. */
  startedAt: string;
  summary: string;
}

/** Made-up data, newest first. */
export const runs: Run[] = [
  {
    id: "run-106",
    name: "Lead scoring",
    status: "running",
    durationSeconds: 252,
    costUsd: 0.38,
    startedAt: "2026-12-26T09:40:00Z",
    summary: "Still scoring new leads, with 640 of 1,100 done so far.",
  },
  {
    id: "run-105",
    name: "Ticket triage",
    status: "succeeded",
    durationSeconds: 48,
    costUsd: 0.07,
    startedAt: "2026-12-26T09:15:00Z",
    summary: "Sorted 32 new tickets and marked 3 of them as urgent.",
  },
  {
    id: "run-104",
    name: "Invoice export",
    status: "failed",
    durationSeconds: 125,
    costUsd: 0.12,
    startedAt: "2026-12-26T06:00:00Z",
    summary:
      "Stopped partway because the accounting service rejected the sign-in, so no invoices were exported.",
  },
  {
    id: "run-103",
    name: "Nightly sync",
    status: "succeeded",
    durationSeconds: 763,
    costUsd: 1.46,
    startedAt: "2026-12-26T02:00:00Z",
    summary: "Synced 18,204 records from the CRM with no errors.",
  },
  {
    id: "run-102",
    name: "Data backfill",
    status: "succeeded",
    durationSeconds: 3849,
    costUsd: 12.8,
    startedAt: "2026-12-25T18:30:00Z",
    summary: "Backfilled 90 days of order history into the warehouse.",
  },
  {
    id: "run-101",
    name: "Weekly digest",
    status: "failed",
    durationSeconds: 9,
    costUsd: 0.01,
    startedAt: "2026-12-21T08:00:00Z",
    summary:
      "Failed before sending anything because the recipient list was empty.",
  },
];
