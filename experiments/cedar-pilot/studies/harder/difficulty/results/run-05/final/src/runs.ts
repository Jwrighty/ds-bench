export type RunStatus = "succeeded" | "failed" | "running";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601, UTC. */
  startedAt: string;
  /** For a running run, the time elapsed so far. */
  durationSeconds: number;
  /** For a running run, the cost so far. */
  costUsd: number;
  summary: string;
}

export const runs: Run[] = [
  {
    id: "run-1",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2026-12-26T02:00:00Z",
    durationSeconds: 252,
    costUsd: 0.38,
    summary: "Synced 12,480 records from the CRM with no errors.",
  },
  {
    id: "run-2",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-26T06:15:00Z",
    durationSeconds: 47,
    costUsd: 0.06,
    summary:
      "The accounting service rejected the credentials, so no invoices were exported.",
  },
  {
    id: "run-3",
    name: "Lead scoring",
    status: "succeeded",
    startedAt: "2026-12-26T07:30:00Z",
    durationSeconds: 725,
    costUsd: 2.14,
    summary: "Scored 3,206 leads and flagged 184 as high priority.",
  },
  {
    id: "run-4",
    name: "Ticket triage",
    status: "running",
    startedAt: "2026-12-26T09:05:00Z",
    durationSeconds: 138,
    costUsd: 0.21,
    summary: "Sorting new support tickets; 57 have been assigned so far.",
  },
  {
    id: "run-5",
    name: "Data backfill",
    status: "succeeded",
    startedAt: "2026-12-25T22:40:00Z",
    durationSeconds: 3909,
    costUsd: 11.72,
    summary: "Backfilled 90 days of event history into the warehouse.",
  },
  {
    id: "run-6",
    name: "Weekly digest",
    status: "failed",
    startedAt: "2026-12-21T08:00:00Z",
    durationSeconds: 9,
    costUsd: 0.01,
    summary:
      "The email template was missing a required field, so the digest was not sent.",
  },
];
