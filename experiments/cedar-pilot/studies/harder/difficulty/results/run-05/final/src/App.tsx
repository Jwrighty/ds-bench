import {
  Badge,
  Button,
  Card,
  Heading,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
  type BadgeProps,
} from "@jwrighty/cedar-react";
import { useState } from "react";
import { runs, type RunStatus } from "./runs";
import "./App.css";

const statuses: Record<
  RunStatus,
  { label: string; badge: BadgeProps["status"] }
> = {
  succeeded: { label: "Succeeded", badge: "success" },
  failed: { label: "Failed", badge: "error" },
  running: { label: "Running", badge: "running" },
};

const costFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const startedFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

/** Always minutes and seconds, so the units line up from row to row. */
function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}m ${seconds}s`;
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = runs.find((run) => run.id === selectedId);

  return (
    <main className="page">
      <Stack gap="lg">
        <Heading level={1}>Recent runs</Heading>

        <Card>
          <div className="table-scroll">
            <Table className="run-table" aria-label="Recent runs">
              <thead>
                <TableRow>
                  <TableHeaderCell scope="col">Name</TableHeaderCell>
                  <TableHeaderCell scope="col">Status</TableHeaderCell>
                  <TableHeaderCell scope="col" align="end">
                    Duration
                  </TableHeaderCell>
                  <TableHeaderCell scope="col" align="end">
                    Cost
                  </TableHeaderCell>
                </TableRow>
              </thead>
              <tbody>
                {runs.map((run) => {
                  const isSelected = run.id === selectedId;
                  const status = statuses[run.status];
                  return (
                    <TableRow
                      key={run.id}
                      isInteractive
                      className="run-row"
                      data-selected={isSelected || undefined}
                      onClick={() => setSelectedId(run.id)}
                    >
                      <TableCell>
                        {/* The button gives keyboard and screen reader users
                            the same action as clicking the row. */}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="run-name"
                          aria-current={isSelected || undefined}
                          onPress={() => setSelectedId(run.id)}
                        >
                          {run.name}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <Badge status={status.badge}>{status.label}</Badge>
                      </TableCell>
                      <TableCell align="end" isNumeric>
                        {formatDuration(run.durationSeconds)}
                      </TableCell>
                      <TableCell align="end" isNumeric>
                        {costFormat.format(run.costUsd)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </tbody>
            </Table>
          </div>
        </Card>

        <section aria-live="polite" aria-label="Run details">
          {selected ? (
            <Card padding="lg">
              <Stack gap="md">
                <Heading level={2} size="lg">
                  {selected.name}
                </Heading>
                <Text size="sm" tone="muted">
                  Started{" "}
                  <time dateTime={selected.startedAt}>
                    {startedFormat.format(new Date(selected.startedAt))} UTC
                  </time>
                </Text>
                <Text>{selected.summary}</Text>
              </Stack>
            </Card>
          ) : (
            <Text tone="muted">Select a run to see its details.</Text>
          )}
        </section>
      </Stack>
    </main>
  );
}
