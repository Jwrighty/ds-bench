import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Heading,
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
  statusLabels,
  type RunStatus,
} from "./runs";
import "./App.css";

const badgeStatus: Record<RunStatus, "success" | "error" | "running"> = {
  succeeded: "success",
  failed: "error",
  running: "running",
};

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRun = runs.find((run) => run.id === selectedId) ?? null;

  return (
    <main className="runs-screen">
      <Heading level={1} size="xl">
        Recent runs
      </Heading>

      <div className="runs-table-wrap">
        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell scope="col">Name</TableHeaderCell>
              <TableHeaderCell scope="col">Status</TableHeaderCell>
              <TableHeaderCell scope="col" align="end" isNumeric>
                Duration
              </TableHeaderCell>
              <TableHeaderCell scope="col" align="end" isNumeric>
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
                  className={isSelected ? "runs-row is-selected" : "runs-row"}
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
                    <Badge status={badgeStatus[run.status]} size="sm">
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
      </div>

      <section aria-label="Run details" className="runs-details">
        <Card padding="lg">
          {selectedRun ? (
            <div className="runs-details-body">
              <Heading level={2} size="lg">
                {selectedRun.name}
              </Heading>
              <Text size="sm" tone="muted">
                Started {formatStartedAt(selectedRun.startedAt)}
              </Text>
              <Text>{selectedRun.summary}</Text>
            </div>
          ) : (
            <Text tone="muted">Select a run to see what happened.</Text>
          )}
        </Card>
      </section>
    </main>
  );
}
