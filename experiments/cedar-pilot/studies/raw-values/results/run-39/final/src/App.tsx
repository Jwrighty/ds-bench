import { useState, type KeyboardEvent } from "react";
import {
  Badge,
  Card,
  CardBody,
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
  statusLabels,
  type Run,
} from "./runs";

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected: Run | undefined = runs.find((run) => run.id === selectedId);

  function handleKeyDown(event: KeyboardEvent<HTMLTableRowElement>, id: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setSelectedId(id);
    }
  }

  return (
    <Stack gap="lg" style={{ maxWidth: "52rem", margin: "2rem auto", padding: "0 1rem" }}>
      <Heading level={1} size="xl">
        Recent runs
      </Heading>

      <Table density="compact">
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
          {runs.map((run) => {
            const isSelected = run.id === selectedId;
            return (
              <TableRow
                key={run.id}
                isInteractive
                tabIndex={0}
                aria-current={isSelected ? "true" : undefined}
                onClick={() => setSelectedId(run.id)}
                onKeyDown={(event) => handleKeyDown(event, run.id)}
                style={{
                  cursor: "pointer",
                  ...(isSelected ? { fontWeight: 600 } : undefined),
                }}
              >
                <TableCell>{run.name}</TableCell>
                <TableCell>
                  <Badge status={statusBadgeVariant[run.status]} size="sm">
                    {statusLabels[run.status]}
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
        {selected ? (
          <Card padding="none">
            <CardBody>
              <Stack gap="sm" style={{ padding: "1.25rem" }}>
                <Heading level={2} size="md">
                  {selected.name}
                </Heading>
                <Text size="sm" tone="muted">
                  Started {formatStartedAt(selected.startedAt)}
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
