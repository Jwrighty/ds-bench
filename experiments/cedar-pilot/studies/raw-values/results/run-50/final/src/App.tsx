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
import {
  STATUS_DISPLAY,
  formatCost,
  formatDuration,
  formatStarted,
  runs,
} from "./runs";
import "./App.css";

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = runs.find((run) => run.id === selectedId) ?? null;

  return (
    <main className="runs-page">
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={1} size="xl">
            Recent runs
          </Heading>
          <Text tone="muted">Select a run to see what happened.</Text>
        </Stack>

        <Card className="runs-card">
          <Table aria-label="Recent runs">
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
                const status = STATUS_DISPLAY[run.status];
                return (
                  <TableRow
                    key={run.id}
                    isInteractive
                    className="run-row"
                    data-selected={isSelected || undefined}
                  >
                    <TableCell>
                      {/* The button's ::after overlay stretches over the whole row, so a press anywhere on the row opens it. */}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="run-open"
                        onPress={() => setSelectedId(run.id)}
                      >
                        {run.name}
                      </Button>
                    </TableCell>
                    <TableCell>
                      <Badge status={status.tone} size="sm">
                        {status.label}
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
        </Card>

        {selected ? (
          <Card padding="lg" className="run-details">
            <section aria-labelledby="run-details-title">
              <Stack gap="sm">
                <Heading id="run-details-title" level={2} size="md">
                  {selected.name}
                </Heading>
                <Text size="sm" tone="muted">
                  Started {formatStarted(selected.startedAt)}
                </Text>
                <Text>{selected.summary}</Text>
              </Stack>
            </section>
          </Card>
        ) : (
          <Text tone="muted">No run selected.</Text>
        )}
      </Stack>
    </main>
  );
}
