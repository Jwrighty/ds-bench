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
import { runs, type Run, type RunStatus } from "./runs";
import "./App.css";

const statusLabels: Record<RunStatus, string> = {
  success: "Succeeded",
  error: "Failed",
  running: "Running",
};

/** Always minutes and padded seconds, so the units line up between rows. */
function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}m ${seconds}s`;
}

const costFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const startedFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

function RunDetails({ run }: { run: Run }) {
  return (
    <Card padding="lg">
      <Stack gap="md">
        <Heading level={2} size="lg">
          {run.name}
        </Heading>
        <Text size="sm" tone="muted">
          Started{" "}
          <time dateTime={run.startedAt}>
            {startedFormat.format(new Date(run.startedAt))} UTC
          </time>
        </Text>
        <Text>{run.summary}</Text>
      </Stack>
    </Card>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRun = runs.find((run) => run.id === selectedId);

  return (
    <Stack as="main" gap="lg" className="page">
      <Heading level={1} id="runs-heading">
        Recent runs
      </Heading>

      <Card className="runs-card">
        <Table aria-labelledby="runs-heading" className="runs-table">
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
              const open = () => setSelectedId(run.id);

              return (
                <TableRow
                  key={run.id}
                  isInteractive
                  data-selected={isSelected}
                  onClick={open}
                >
                  <TableCell>
                    {/* The button gives keyboard and screen reader users the same action as the row. */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="run-name"
                      aria-current={isSelected ? "true" : undefined}
                      onPress={open}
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
                    {costFormat.format(run.cost)}
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>
      </Card>

      <div aria-live="polite">
        {selectedRun ? (
          <RunDetails run={selectedRun} />
        ) : (
          <Text tone="muted">Select a run to see what happened.</Text>
        )}
      </div>
    </Stack>
  );
}
