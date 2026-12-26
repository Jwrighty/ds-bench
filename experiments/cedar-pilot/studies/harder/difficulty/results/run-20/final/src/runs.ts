export type RunStatus = "success" | "error" | "running";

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

export const runs: Run[] = [
  {
    id: "nightly-sync",
    name: "Nightly sync",
    status: "success",
    durationSeconds: 252,
    costUsd: 0.42,
    startedAt: "2026-12-26T02:00:00Z",
    summary: "Synced 12,480 records from the CRM with no conflicts.",
  },
  {
    id: "invoice-export",
    name: "Invoice export",
    status: "error",
    durationSeconds: 38,
    costUsd: 0.07,
    startedAt: "2026-12-26T01:15:00Z",
    summary: "Stopped because the accounting service rejected the access token, so no invoices were exported.",
  },
  {
    id: "lead-scoring",
    name: "Lead scoring",
    status: "success",
    durationSeconds: 725,
    costUsd: 1.86,
    startedAt: "2026-12-25T23:30:00Z",
    summary: "Scored 3,215 leads and flagged 148 for follow-up.",
  },
  {
    id: "ticket-triage",
    name: "Ticket triage",
    status: "running",
    durationSeconds: 96,
    costUsd: 0.19,
    startedAt: "2026-12-26T08:45:00Z",
    summary: "Still sorting the open ticket queue, with 64 of 210 tickets labelled so far.",
  },
  {
    id: "data-backfill",
    name: "Data backfill",
    status: "error",
    durationSeconds: 3909,
    costUsd: 12.3,
    startedAt: "2026-12-25T18:00:00Z",
    summary: "Timed out after filling 9 of 12 months; October to December still need to be run.",
  },
  {
    id: "weekly-digest",
    name: "Weekly digest",
    status: "success",
    durationSeconds: 124,
    costUsd: 0.31,
    startedAt: "2026-12-21T07:00:00Z",
    summary: "Sent the digest to 1,902 subscribers.",
  },
];
