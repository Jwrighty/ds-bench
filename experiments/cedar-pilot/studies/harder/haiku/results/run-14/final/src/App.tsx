import { useState, type CSSProperties } from "react";
import {
  Badge,
  Box,
  Card,
  Heading,
  Stack,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";
import {
  RUNS,
  formatCost,
  formatDuration,
  formatStarted,
  statusLabel,
  type Run,
  type RunStatus,
} from "./runs";

const BADGE_STATUS: Record<RunStatus, "success" | "error" | "running" | "neutral"> = {
  succeeded: "success",
  failed: "error",
  running: "running",
  queued: "neutral",
};

// Strips native button chrome so the run name reads as text, while keeping it a
// real, keyboard-focusable control. Its click also bubbles to the row; selecting
// the same run twice is harmless.
const runNameButtonStyle: CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  margin: 0,
  font: "inherit",
  color: "inherit",
  textAlign: "left",
  cursor: "pointer",
  textDecoration: "underline",
  textUnderlineOffset: "0.2em",
};

const selectedRowStyle: CSSProperties = {
  backgroundColor: "var(--semantic-color-action-subtle)",
};

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = RUNS.find((run) => run.id === selectedId) ?? null;

  return (
    <Box as="main" padding="lg">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Recent runs
          </Heading>
          <Text tone="muted">Select a run to see what happened.</Text>
        </Stack>

        <Table density="comfortable" style={{ width: "100%" }}>
          <thead>
            <TableRow>
              <TableHeaderCell>Name</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell align="end">Duration</TableHeaderCell>
              <TableHeaderCell align="end">Cost</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {RUNS.map((run) => (
              <RunRow
                key={run.id}
                run={run}
                isSelected={run.id === selectedId}
                onSelect={() => setSelectedId(run.id)}
              />
            ))}
          </tbody>
        </Table>

        <section aria-live="polite" aria-label="Run details">
          {selected ? (
            <Card padding="lg">
              <Stack gap="sm">
                <Heading level={2} size="md">
                  {selected.name}
                </Heading>
                <Text tone="muted" size="sm">
                  Started {formatStarted(selected.startedAt)}
                </Text>
                <Text>{selected.summary}</Text>
              </Stack>
            </Card>
          ) : (
            <Text tone="muted">No run selected.</Text>
          )}
        </section>
      </Stack>
    </Box>
  );
}

interface RunRowProps {
  run: Run;
  isSelected: boolean;
  onSelect: () => void;
}

function RunRow({ run, isSelected, onSelect }: RunRowProps) {
  return (
    <TableRow
      isInteractive
      onClick={onSelect}
      aria-current={isSelected ? "true" : undefined}
      style={{ cursor: "pointer", ...(isSelected ? selectedRowStyle : {}) }}
    >
      <TableCell>
        <button type="button" onClick={onSelect} style={runNameButtonStyle}>
          {run.name}
        </button>
      </TableCell>
      <TableCell>
        <Badge status={BADGE_STATUS[run.status]} size="sm">
          {statusLabel(run.status)}
        </Badge>
      </TableCell>
      <TableCell align="end" isNumeric>
        {formatDuration(run.durationSeconds)}
      </TableCell>
      <TableCell align="end" isNumeric>
        {formatCost(run.costCents)}
      </TableCell>
    </TableRow>
  );
}
