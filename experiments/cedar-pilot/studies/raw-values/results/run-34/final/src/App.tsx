import { useState } from "react";
import {
  Badge,
  Button,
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
import "./App.css";
import {
  formatCost,
  formatDuration,
  formatStartedAt,
  runs,
} from "./runs";

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRun = runs.find((run) => run.id === selectedId) ?? null;

  return (
    <main className="app">
      <Stack gap="lg">
        <Heading level={1} size="xl">
          Recent runs
        </Heading>

        <div className="runs">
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
                    data-selected={isSelected ? "true" : undefined}
                    onClick={() => setSelectedId(run.id)}
                  >
                    <TableCell>
                      {/* The button makes rows keyboard-operable; the row click covers the rest of the row. */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="run-select"
                        onPress={() => setSelectedId(run.id)}
                      >
                        {run.name}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Badge status={run.status} size="sm">
                        {run.statusLabel}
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
        </div>

        <section aria-live="polite" aria-label="Run details">
          <Card>
            <CardHeader>
              <Heading level={2} size="lg">
                {selectedRun ? selectedRun.name : "Run details"}
              </Heading>
            </CardHeader>
            <CardBody>
              {selectedRun ? (
                <Stack gap="sm">
                  <Text>
                    <strong>Started:</strong>{" "}
                    {formatStartedAt(selectedRun.startedAt)}
                  </Text>
                  <Text>{selectedRun.summary}</Text>
                </Stack>
              ) : (
                <Text tone="muted">Select a run to see what happened.</Text>
              )}
            </CardBody>
          </Card>
        </section>
      </Stack>
    </main>
  );
}
