import { useState } from "react";
import {
  Badge,
  Button,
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
  statusLabel,
} from "./runs";
import "./App.css";

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRun = runs.find((run) => run.id === selectedId) ?? null;

  return (
    <main className="app">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Recent runs
          </Heading>
          <Text tone="muted">Select a run to see what happened.</Text>
        </Stack>

        <Table density="compact" aria-label="Recent runs">
          <thead>
            <TableRow>
              <TableHeaderCell>Run</TableHeaderCell>
              <TableHeaderCell>Status</TableHeaderCell>
              <TableHeaderCell align="end" isNumeric>
                Duration (m:ss)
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
                  className={isSelected ? "run-row is-selected" : "run-row"}
                  onClick={() => setSelectedId(run.id)}
                >
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      onPress={() => setSelectedId(run.id)}
                    >
                      {run.name}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Badge status={run.status}>{statusLabel(run.status)}</Badge>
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

        <section aria-labelledby="run-details-heading" aria-live="polite">
          <Card padding="lg">
            <CardBody>
              {selectedRun ? (
                <Stack gap="sm">
                  <Heading id="run-details-heading" level={2} size="md">
                    {selectedRun.name}
                  </Heading>
                  <Text tone="muted" size="sm">
                    Started {formatStartedAt(selectedRun.startedAt)}
                  </Text>
                  <Text>{selectedRun.summary}</Text>
                </Stack>
              ) : (
                <Stack gap="sm">
                  <Heading id="run-details-heading" level={2} size="md">
                    Run details
                  </Heading>
                  <Text tone="muted">No run selected.</Text>
                </Stack>
              )}
            </CardBody>
          </Card>
        </section>
      </Stack>
    </main>
  );
}
