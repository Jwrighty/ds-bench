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
import "./App.css";
import {
  formatCost,
  formatDuration,
  formatStartedAt,
  runs,
  statusLabel,
  type Run,
  type RunStatus,
} from "./runs";

const BADGE_STATUS: Record<RunStatus, "success" | "error" | "neutral"> = {
  succeeded: "success",
  failed: "error",
  cancelled: "neutral",
};

function RunDetails({ run }: { run: Run }) {
  return (
    <Card padding="lg" aria-live="polite" data-testid="run-details">
      <CardBody>
        <Stack gap="sm">
          <Heading level={2} size="sm">
            {run.name}
          </Heading>
          <Text tone="muted" size="sm">
            Started {formatStartedAt(run.startedAt)}
          </Text>
          <Text>{run.summary}</Text>
        </Stack>
      </CardBody>
    </Card>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRun = runs.find((run) => run.id === selectedId) ?? null;

  return (
    <main className="runs-page">
      <Stack gap="lg">
        <Heading level={1} size="lg">
          Recent runs
        </Heading>

        <Table density="comfortable" aria-label="Recent runs">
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
                  data-selected={isSelected || undefined}
                  className="run-row"
                  onClick={() => setSelectedId(run.id)}
                >
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="run-row__name"
                      aria-pressed={isSelected}
                      onPress={() => setSelectedId(run.id)}
                    >
                      {run.name}
                    </Button>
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
                    {formatCost(run.costUsd)}
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>

        {selectedRun ? (
          <RunDetails run={selectedRun} />
        ) : (
          <Text tone="muted">Select a run to see its details.</Text>
        )}
      </Stack>
    </main>
  );
}
