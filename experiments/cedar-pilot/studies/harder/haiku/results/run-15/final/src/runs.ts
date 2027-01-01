export type RunStatus = "succeeded" | "failed" | "running" | "cancelled";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** Total run time in seconds (elapsed so far for a running run). */
  durationSeconds: number;
  /** Cost in US dollars. */
  costUsd: number;
  /** ISO 8601 start time, in UTC. */
  startedAt: string;
  summary: string;
}

// Most recent first.
export const runs: Run[] = [
  {
    id: "run-6",
    name: "Lead scoring",
    status: "running",
    durationSeconds: 2470,
    costUsd: 0.94,
    startedAt: "2026-12-31T09:40:00Z",
    summary:
      "Scoring 2,310 new leads. About 1,900 have been scored so far; the run is still in progress.",
  },
  {
    id: "run-5",
    name: "Invoice export",
    status: "failed",
    durationSeconds: 188,
    costUsd: 0.27,
    startedAt: "2026-12-31T06:15:00Z",
    summary:
      "Exporting last week's invoices to the accounting system. The job stopped after 3 of 40 batches because the API token had expired, so the export is incomplete.",
  },
  {
    id: "run-4",
    name: "Nightly sync",
    status: "succeeded",
    durationSeconds: 872,
    costUsd: 1.86,
    startedAt: "2026-12-31T02:00:00Z",
    summary:
      "Synced customer records from the CRM into the warehouse. All 12,480 records were processed with no errors.",
  },
  {
    id: "run-3",
    name: "Ticket triage",
    status: "succeeded",
    durationSeconds: 405,
    costUsd: 0.58,
    startedAt: "2026-12-30T18:05:00Z",
    summary:
      "Labelled 845 support tickets by priority. 12 tickets were skipped because their text was empty.",
  },
  {
    id: "run-2",
    name: "Data backfill",
    status: "cancelled",
    durationSeconds: 7212,
    costUsd: 4.71,
    startedAt: "2026-12-30T11:20:00Z",
    summary:
      "Backfilling events from October 2026 into the analytics store. An operator cancelled the run after two hours, so part of the range is missing.",
  },
  {
    id: "run-1",
    name: "Weekly digest",
    status: "succeeded",
    durationSeconds: 112,
    costUsd: 0.09,
    startedAt: "2026-12-28T08:00:00Z",
    summary:
      "Sent the weekly summary email to 1,204 subscribers. Completed with 4 bounces recorded.",
  },
];
