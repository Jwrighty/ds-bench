import { useState, type CSSProperties } from "react";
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
import {
  RUNS,
  STATUS_BADGE,
  STATUS_LABELS,
  formatCost,
  formatDuration,
  formatStartedAt,
} from "./runs";

const nameButtonStyle: CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  margin: 0,
  font: "inherit",
  color: "inherit",
  textAlign: "start",
  cursor: "pointer",
  textDecoration: "underline",
  textUnderlineOffset: "0.2em",
};

export default function RunsScreen() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRun = RUNS.find((run) => run.id === selectedId) ?? null;

  return (
    <main style={{ maxWidth: 960, margin: "0 auto", padding: "2rem 1rem" }}>
      <Stack gap="lg">
        <Heading level={1} size="xl">
          Recent runs
        </Heading>

        <Table density="comfortable">
          <thead>
            <TableRow>
              <TableHeaderCell>Run</TableHeaderCell>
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
            {RUNS.map((run) => {
              const isSelected = run.id === selectedId;
              return (
                <TableRow
                  key={run.id}
                  isInteractive
                  aria-current={isSelected ? "true" : undefined}
                  data-selected={isSelected || undefined}
                  onClick={() => setSelectedId(run.id)}
                  style={{
                    cursor: "pointer",
                    background: isSelected
                      ? "var(--semantic-color-action-subtle)"
                      : undefined,
                  }}
                >
                  <TableCell>
                    <button
                      type="button"
                      style={nameButtonStyle}
                      onClick={() => setSelectedId(run.id)}
                    >
                      {run.name}
                    </button>
                  </TableCell>
                  <TableCell>
                    <Badge status={STATUS_BADGE[run.status]} size="sm">
                      {STATUS_LABELS[run.status]}
                    </Badge>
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
          {selectedRun ? (
            <Card padding="none">
              <CardHeader style={{ padding: "1rem 1.25rem" }}>
                <Heading level={2} size="md">
                  {selectedRun.name}
                </Heading>
              </CardHeader>
              <CardBody style={{ padding: "1rem 1.25rem" }}>
                <Stack gap="sm">
                  <Text size="sm" tone="muted">
                    Started {formatStartedAt(selectedRun.startedAt)}
                  </Text>
                  <Text>{selectedRun.summary}</Text>
                </Stack>
              </CardBody>
            </Card>
          ) : (
            <Text tone="muted">Select a run to see its details.</Text>
          )}
        </section>
      </Stack>
    </main>
  );
}
