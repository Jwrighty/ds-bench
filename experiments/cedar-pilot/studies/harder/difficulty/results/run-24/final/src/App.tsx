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

const statuses: Record<
  RunStatus,
  { label: string; badge: BadgeProps["status"] }
> = {
  succeeded: { label: "Succeeded", badge: "success" },
  failed: { label: "Failed", badge: "error" },
  running: { label: "Running", badge: "running" },
};

const startedFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

const costFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Always minutes and seconds, so every row reads in the same units. */
function formatDuration(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}m ${seconds}s`;
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = runs.find((run) => run.id === selectedId);

  return (
    <Stack as="main" gap="lg" className="runs-page">
      <Heading level={1} id="runs-heading">
        Recent runs
      </Heading>

      <Card className="runs-list">
        <Table className="runs-table" aria-labelledby="runs-heading">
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
                  className="runs-row"
                  data-selected={isSelected}
                  onClick={() => setSelectedId(run.id)}
                >
                  <TableCell>
                    {/* The button gives keyboard and screen reader users the
                        same action that clicking the row gives. */}
                    <Button
                      variant="ghost"
                      size="sm"
                      className="runs-name"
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
                  <TableCell align="end" isNumeric className="runs-figure">
                    {formatDuration(run.durationSeconds)}
                  </TableCell>
                  <TableCell align="end" isNumeric className="runs-figure">
                    {costFormat.format(run.costUsd)}
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>
      </Card>

      {/* Stays mounted so that changes to the details are announced. */}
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
          <Text tone="muted">Select a run to see what happened.</Text>
        )}
      </div>
    </Stack>
  );
}
