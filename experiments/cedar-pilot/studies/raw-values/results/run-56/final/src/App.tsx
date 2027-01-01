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
  formatCost,
  formatDuration,
  formatStartedAt,
  runs,
  statusBadgeVariant,
  statusLabel,
  type Run,
} from "./runs";

const pageStyle: CSSProperties = {
  maxWidth: 960,
  margin: "0 auto",
  padding: 24,
};

// Makes a native button read as cell text while keeping its focus outline visible.
const rowButtonStyle: CSSProperties = {
  background: "none",
  border: "none",
  padding: 0,
  margin: 0,
  cursor: "pointer",
  font: "inherit",
  color: "inherit",
  textAlign: "left",
  fontWeight: 600,
};

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = runs.find((run) => run.id === selectedId) ?? null;

  return (
    <div style={pageStyle}>
      <Stack gap="lg">
        <Heading level={1} size="xl">
          Recent runs
        </Heading>

        <Table density="compact">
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
            {runs.map((run) => (
              <RunRow
                key={run.id}
                run={run}
                isSelected={run.id === selectedId}
                onSelect={() => setSelectedId(run.id)}
              />
            ))}
          </tbody>
        </Table>

        {selected ? <RunDetails run={selected} /> : (
          <Text tone="muted">Select a run to see its details.</Text>
        )}
      </Stack>
    </div>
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
      style={
        isSelected
          ? { backgroundColor: "var(--semantic-color-surface-sunken)" }
          : undefined
      }
    >
      <TableCell>
        {/* Button gives keyboard access; the row's click handler makes the whole row selectable. */}
        <button
          type="button"
          style={rowButtonStyle}
          aria-current={isSelected ? "true" : undefined}
        >
          {run.name}
        </button>
      </TableCell>
      <TableCell>
        <Badge status={statusBadgeVariant(run.status)} size="sm">
          {statusLabel(run.status)}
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
}

function RunDetails({ run }: { run: Run }) {
  return (
    <Card padding="none" aria-labelledby="run-details-title">
      <CardHeader style={{ padding: 16 }}>
        <Stack gap="sm">
          <Heading id="run-details-title" level={2} size="md">
            {run.name}
          </Heading>
          <Badge status={statusBadgeVariant(run.status)} size="sm">
            {statusLabel(run.status)}
          </Badge>
        </Stack>
      </CardHeader>
      <CardBody style={{ padding: 16 }}>
        <Stack gap="sm">
          <Text>
            <Text as="span" weight="semibold">Started: </Text>
            {formatStartedAt(run.startedAt)}
          </Text>
          <Text>{run.summary}</Text>
        </Stack>
      </CardBody>
    </Card>
  );
}
