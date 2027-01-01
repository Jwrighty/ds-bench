export type RunStatus = "succeeded" | "failed" | "cancelled";

export interface Run {
  id: string;
  name: string;
  status: RunStatus;
  /** Total run time in whole seconds. */
  durationSeconds: number;
  /** Total cost in US dollars. */
  costUsd: number;
  /** ISO 8601 start time, in UTC. */
  startedAt: string;
  /** Plain-language summary of what happened during the run. */
  summary: string;
}

// In-memory sample data. There is no backend yet.
export const runs: Run[] = [
  {
    id: "run-001",
    name: "Nightly sync",
    status: "succeeded",
    durationSeconds: 754,
    costUsd: 1.82,
    startedAt: "2027-01-01T02:00:00Z",
    summary:
      "Pulled 12,408 changed records from the source system and wrote them to the warehouse. No errors were reported.",
  },
  {
    id: "run-002",
    name: "Invoice export",
    status: "failed",
    durationSeconds: 193,
    costUsd: 0.47,
    startedAt: "2027-01-01T06:15:00Z",
    summary:
      "Exported 318 invoices, then stopped when the PDF renderer timed out on invoice 319. The remaining invoices were not exported.",
  },
  {
    id: "run-003",
    name: "Lead scoring",
    status: "succeeded",
    durationSeconds: 1268,
    costUsd: 3.41,
    startedAt: "2027-01-01T08:30:00Z",
    summary:
      "Scored 4,912 new leads against the current model. Scores were written back to the CRM.",
  },
  {
    id: "run-004",
    name: "Ticket triage",
    status: "cancelled",
    durationSeconds: 442,
    costUsd: 0.96,
    startedAt: "2027-01-01T09:45:00Z",
    summary:
      "Was cancelled by an operator after 442 seconds. About half of the open tickets had been labelled before the cancel.",
  },
  {
    id: "run-005",
    name: "Data backfill",
    status: "succeeded",
    durationSeconds: 3725,
    costUsd: 12.6,
    startedAt: "2026-12-31T22:00:00Z",
    summary:
      "Reprocessed events from the last 30 days to fill a gap in the analytics tables. Finished with no failed batches.",
  },
  {
    id: "run-006",
    name: "Weekly digest",
    status: "failed",
    durationSeconds: 58,
    costUsd: 0.11,
    startedAt: "2027-01-01T07:00:00Z",
    summary:
      "Failed while sending the digest email: the mail provider rejected the request with a rate-limit error. No emails were delivered.",
  },
];

const STATUS_LABELS: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  cancelled: "Cancelled",
};

export function statusLabel(status: RunStatus): string {
  return STATUS_LABELS[status];
}

/** Formats seconds as m:ss, or h:mm:ss for runs of an hour or more. */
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

export function formatCost(costUsd: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(costUsd);
}

export function formatStartedAt(iso: string): string {
  return (
    new Intl.DateTimeFormat("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }).format(new Date(iso)) + " UTC"
  );
}
