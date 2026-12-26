export type RunStatus = "success" | "error" | "running";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** For a running run, the time elapsed so far. */
  durationSeconds: number;
  /** US dollars. For a running run, the cost so far. */
  cost: number;
  /** ISO 8601, UTC. */
  startedAt: string;
  summary: string;
}

export const runs: Run[] = [
  {
    id: "run-1",
    name: "Nightly sync",
    status: "success",
    durationSeconds: 252,
    cost: 0.84,
    startedAt: "2026-12-26T02:00:00Z",
    summary: "Synced 12,480 records from the CRM with no errors.",
  },
  {
    id: "run-2",
    name: "Invoice export",
    status: "error",
    durationSeconds: 38,
    cost: 0.07,
    startedAt: "2026-12-26T06:15:00Z",
    summary:
      "The export stopped because the accounting system rejected the access token, so no invoices were sent.",
  },
  {
    id: "run-3",
    name: "Lead scoring",
    status: "success",
    durationSeconds: 727,
    cost: 3.15,
    startedAt: "2026-12-26T07:30:00Z",
    summary: "Scored 1,926 new leads and flagged 84 for sales follow-up.",
  },
  {
    id: "run-4",
    name: "Ticket triage",
    status: "running",
    durationSeconds: 95,
    cost: 0.22,
    startedAt: "2026-12-26T09:05:00Z",
    summary: "Still sorting the open tickets; 61 of 140 have been assigned so far.",
  },
  {
    id: "run-5",
    name: "Data backfill",
    status: "success",
    durationSeconds: 2883,
    cost: 12.4,
    startedAt: "2026-12-25T22:10:00Z",
    summary: "Backfilled 90 days of usage history into the reporting tables.",
  },
  {
    id: "run-6",
    name: "Weekly digest",
    status: "error",
    durationSeconds: 126,
    cost: 0.41,
    startedAt: "2026-12-21T08:00:00Z",
    summary:
      "The digest was drafted, but the email service timed out before any messages were delivered.",
  },
];
