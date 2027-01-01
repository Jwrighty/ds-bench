import { useState } from "react";
import {
  Card,
  CardBody,
  CardHeader,
  Heading,
  Stack,
  StatusPill,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";
import {
  STATUS_LABELS,
  formatCost,
  formatDuration,
  formatStartedAt,
  runs,
  type Run,
  type RunStatus,
} from "./runs";

const STATUS_TONE: Record<RunStatus, "success" | "error" | "running" | "neutral"> = {
  succeeded: "success",
  failed: "error",
  running: "running",
  cancelled: "neutral",
};

const resetButtonStyle = {
  background: "none",
  border: "none",
  padding: 0,
  margin: 0,
  font: "inherit",
  color: "inherit",
  textAlign: "start",
  cursor: "pointer",
} as const;

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected: Run | undefined = runs.find((run) => run.id === selectedId);

  return (
    <Stack gap="lg" style={{ padding: "2rem", maxWidth: "60rem", margin: "0 auto" }}>
      <Heading level={1} size="xl">
        Recent runs
      </Heading>

      <Table density="comfortable">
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
                aria-current={isSelected ? "true" : undefined}
                onClick={() => setSelectedId(run.id)}
                style={{
                  cursor: "pointer",
                  boxShadow: isSelected ? "inset 3px 0 0 currentColor" : undefined,
                }}
              >
                <TableCell>
                  <button
                    type="button"
                    style={resetButtonStyle}
                    aria-pressed={isSelected}
                    onClick={(event) => {
                      // The row handles the click; keep the button from
                      // selecting twice via the bubbled event.
                      event.stopPropagation();
                      setSelectedId(run.id);
                    }}
                  >
                    {run.name}
                  </button>
                </TableCell>
                <TableCell>
                  <StatusPill status={STATUS_TONE[run.status]} size="sm">
                    {STATUS_LABELS[run.status]}
                  </StatusPill>
                </TableCell>
                <TableCell align="end" isNumeric>
                  {formatDuration(run.durationSeconds)}
                </TableCell>
                <TableCell align="end" isNumeric>
                  {formatCost(run.costUsd)}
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
            <CardBody style={{ padding: "0 1.25rem 1.25rem" }}>
              <Stack gap="sm">
                <Text>
                  <Text as="strong" weight="semibold">
                    Started:{" "}
                  </Text>
                  {formatStartedAt(selected.startedAt)}
                </Text>
                <Text>
                  <Text as="strong" weight="semibold">
                    Status:{" "}
                  </Text>
                  {STATUS_LABELS[selected.status]}
                </Text>
                <Text>{selected.summary}</Text>
              </Stack>
            </CardBody>
          </Card>
        ) : (
          <Text tone="muted">Select a run to see its details.</Text>
        )}
      </section>
    </Stack>
  );
}
