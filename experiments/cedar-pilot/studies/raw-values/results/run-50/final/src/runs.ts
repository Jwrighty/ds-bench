import type { BadgeProps } from "@jwrighty/cedar-react";

export type RunStatus = "succeeded" | "running" | "failed" | "cancelled";

export type Run = {
  id: string;
  name: string;
  status: RunStatus;
  /** ISO 8601 timestamp in UTC. */
  startedAt: string;
  /** Total run time in seconds. For a running run, the time elapsed so far. */
  durationSeconds: number;
  costUsd: number;
  summary: string;
};

/** In-memory sample data, newest first. */
export const runs: Run[] = [
  {
    id: "lead-scoring",
    name: "Lead scoring",
    status: "running",
    startedAt: "2027-01-01T08:15:00Z",
    durationSeconds: 725,
    costUsd: 1.37,
    summary:
      "Scoring is still in progress for the latest lead batch. 6,300 of 9,000 leads have been scored so far.",
  },
  {
    id: "nightly-sync",
    name: "Nightly sync",
    status: "succeeded",
    startedAt: "2027-01-01T02:00:00Z",
    durationSeconds: 252,
    costUsd: 0.84,
    summary:
      "Copied customer and order records from the primary database to the reporting warehouse. All 42,180 rows synced with no errors.",
  },
  {
    id: "invoice-export",
    name: "Invoice export",
    status: "failed",
    startedAt: "2026-12-31T22:30:00Z",
    durationSeconds: 98,
    costUsd: 0.21,
    summary:
      "Stopped after exporting 1,204 of 3,870 invoices, when the accounting API returned a rate-limit error. Invoices after that point were not exported.",
  },
  {
    id: "ticket-triage",
    name: "Ticket triage",
    status: "succeeded",
    startedAt: "2026-12-31T16:00:00Z",
    durationSeconds: 734,
    costUsd: 0.46,
    summary:
      "Classified 512 new support tickets by topic and priority. Nine tickets were left unassigned because the model's confidence was below the threshold.",
  },
  {
    id: "data-backfill",
    name: "Data backfill",
    status: "cancelled",
    startedAt: "2026-12-30T09:00:00Z",
    durationSeconds: 3725,
    costUsd: 3.12,
    summary:
      "Cancelled by an operator after about an hour. Records for 2026-10 through 2026-12 were backfilled before the run was stopped; earlier months were not processed.",
  },
  {
    id: "weekly-digest",
    name: "Weekly digest",
    status: "succeeded",
    startedAt: "2026-12-28T07:00:00Z",
    durationSeconds: 41,
    costUsd: 0.05,
    summary:
      "Generated the weekly summary and sent it to 318 subscribers. Two addresses bounced and were flagged for review.",
  },
];

type StatusDisplay = { label: string; tone: NonNullable<BadgeProps["status"]> };

export const STATUS_DISPLAY: Record<RunStatus, StatusDisplay> = {
  succeeded: { label: "Succeeded", tone: "success" },
  running: { label: "Running", tone: "running" },
  failed: { label: "Failed", tone: "error" },
  cancelled: { label: "Cancelled", tone: "neutral" },
};

/** Formats seconds as "Xm YYs" so every duration has the same shape and aligns in a column. */
export function formatDuration(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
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

export function formatStarted(iso: string): string {
  return `${startedFormat.format(new Date(iso))} UTC`;
}
