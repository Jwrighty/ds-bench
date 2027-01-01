import { useState } from "react";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";
import { runs, type Run, type RunStatus } from "./runs";

const statusLabels: Record<RunStatus, string> = {
  succeeded: "Succeeded",
  failed: "Failed",
  running: "Running",
  cancelled: "Cancelled",
};

const statusBadge: Record<RunStatus, "success" | "error" | "running" | "neutral"> = {
  succeeded: "success",
  failed: "error",
  running: "running",
  cancelled: "neutral",
};

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Always h:mm:ss so durations line up and compare directly. */
function formatDuration(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = Math.floor(totalSeconds % 60);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${h}:${pad(m)}:${pad(s)}`;
}

function formatStarted(iso: string): string {
  return (
    new Date(iso).toLocaleString("en-US", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "UTC",
    }) + " UTC"
  );
}

const cellReset = {
  background: "none",
  border: "none",
  padding: 0,
  margin: 0,
  font: "inherit",
  color: "inherit",
  textAlign: "left" as const,
  cursor: "pointer",
};

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected: Run | undefined = runs.find((r) => r.id === selectedId);

  return (
    <Stack gap="lg" style={{ maxWidth: 960, margin: "0 auto", padding: "2rem 1rem" }}>
      <Stack gap="sm">
        <Heading level={1} size="xl">
          Recent runs
        </Heading>
        <Text tone="muted">Select a run to see what happened.</Text>
      </Stack>

      <Table density="compact" aria-label="Recent runs">
        <thead>
          <TableRow>
            <TableHeaderCell>Name</TableHeaderCell>
            <TableHeaderCell>Status</TableHeaderCell>
            <TableHeaderCell align="end" isNumeric>
              Duration
            </TableHeaderCell>
            <TableHeaderCell align="end" isNumeric>
              Cost
            </TableHeaderCell>
          </TableRow>
        </thead>
        <tbody>
          {runs.map((run) => {
            const isSelected = run.id === selectedId;
            return (
              <TableRow
                key={run.id}
                isInteractive
                data-selected={isSelected || undefined}
                onClick={() => setSelectedId(run.id)}
                style={{
                  cursor: "pointer",
                  backgroundColor: isSelected
                    ? "var(--semantic-color-surface-sunken)"
                    : undefined,
                }}
              >
                <TableCell>
                  {/* Clicks bubble up to the row, which handles selection. */}
                  <button
                    type="button"
                    style={cellReset}
                    aria-current={isSelected ? "true" : undefined}
                  >
                    {run.name}
                  </button>
                </TableCell>
                <TableCell>
                  <Badge status={statusBadge[run.status]} size="sm">
                    {statusLabels[run.status]}
                  </Badge>
                </TableCell>
                <TableCell align="end" isNumeric>
                  {formatDuration(run.durationSeconds)}
                </TableCell>
                <TableCell align="end" isNumeric>
                  {currency.format(run.costUsd)}
                </TableCell>
              </TableRow>
            );
          })}
        </tbody>
      </Table>

      <section aria-live="polite" aria-label="Run details">
        {selected ? (
          <Card padding="none">
            <CardHeader style={{ padding: "1rem 1.25rem" }}>
              <Heading level={2} size="md">
                {selected.name}
              </Heading>
            </CardHeader>
            <CardBody style={{ padding: "1rem 1.25rem" }}>
              <Stack gap="sm">
                <Text>
                  <Text as="span" weight="semibold">
                    Started:{" "}
                  </Text>
                  {formatStarted(selected.startedAt)}
                </Text>
                <Text>
                  <Text as="span" weight="semibold">
                    Status:{" "}
                  </Text>
                  {statusLabels[selected.status]}
                </Text>
                <Text>{selected.summary}</Text>
              </Stack>
            </CardBody>
          </Card>
        ) : (
          <Text tone="muted">No run selected.</Text>
        )}
      </section>
    </Stack>
  );
}
