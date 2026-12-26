import { useState } from "react";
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
import { runs, type RunStatus } from "./runs";
import "./App.css";

const statuses: Record<RunStatus, { label: string; badge: BadgeProps["status"] }> = {
  succeeded: { label: "Succeeded", badge: "success" },
  failed: { label: "Failed", badge: "error" },
  running: { label: "Running", badge: "running" },
};

const costFormat = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

const startedFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

/** Every duration uses the same units so rows can be compared at a glance. */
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
            <Table density="compact" aria-label="Recent runs">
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
                      className="run-row"
                      data-selected={isSelected}
                      isInteractive
                      onClick={() => setSelectedId(run.id)}
                    >
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="run-name"
                          aria-current={isSelected ? "true" : undefined}
                          onPress={() => setSelectedId(run.id)}
                        >
                          {run.name}
                        </Button>
                      </TableCell>
                      <TableCell>
                        <Badge status={status.badge} size="sm">
                          {status.label}
                        </Badge>
                      </TableCell>
                      <TableCell align="end" isNumeric className="nowrap">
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

        {/* Stays mounted so screen readers announce each newly opened run. */}
        <div aria-live="polite" aria-atomic="true">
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
            <Text size="sm" tone="muted">
              Select a run to see what happened.
            </Text>
          )}
        </div>
      </Stack>
    </main>
  );
}
