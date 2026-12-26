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
} from "@jwrighty/cedar-react";
import { runs, type RunStatus } from "./runs";
import "./App.css";

const statusLabels: Record<RunStatus, string> = {
  success: "Succeeded",
  error: "Failed",
  running: "Running",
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

/** Always minutes and padded seconds, so every row reads in the same units. */
function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}m ${seconds}s`;
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = runs.find((run) => run.id === selectedId);

  return (
    <Stack as="main" gap="lg" className="page">
      <Heading level={1} size="xl">
        Recent runs
      </Heading>

      <Card className="table-scroll">
        <Table aria-label="Recent runs">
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
            {runs.map((run) => (
              <TableRow
                key={run.id}
                className="run-row"
                isInteractive
                aria-current={run.id === selectedId ? "true" : undefined}
                onClick={() => setSelectedId(run.id)}
              >
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="run-name"
                    aria-controls="run-details"
                    onPress={() => setSelectedId(run.id)}
                  >
                    {run.name}
                  </Button>
                </TableCell>
                <TableCell>
                  <Badge status={run.status}>{statusLabels[run.status]}</Badge>
                </TableCell>
                <TableCell align="end" isNumeric>
                  {formatDuration(run.durationSeconds)}
                </TableCell>
                <TableCell align="end" isNumeric>
                  {costFormat.format(run.costUsd)}
                </TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Card>

      {/* Stays mounted so screen readers announce each newly opened run. */}
      <div id="run-details" aria-live="polite" aria-atomic="true">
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
          <Text tone="muted">Select a run to see what happened.</Text>
        )}
      </div>
    </Stack>
  );
}
