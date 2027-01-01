import "./App.css";
import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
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
  formatStart,
  runs,
  type RunStatus,
} from "./runs";

const statusBadge: Record<RunStatus, "success" | "error" | "running"> = {
  Succeeded: "success",
  Failed: "error",
  Running: "running",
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
                  className={isSelected ? "run-row is-selected" : "run-row"}
                >
                  <TableCell>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="run-select"
                      aria-current={isSelected ? "true" : undefined}
                      onPress={() => setSelectedId(run.id)}
                    >
                      {run.name}
                    </Button>
                  </TableCell>
                  <TableCell>
                    <Badge status={statusBadge[run.status]} size="sm">
                      {run.status}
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
        {selectedRun ? (
          <Card>
            <CardHeader>
              <Heading level={2} size="lg">
                {selectedRun.name}
              </Heading>
            </CardHeader>
            <CardBody>
              <Text as="p" size="sm" className="run-details-started">
                Started {formatStart(selectedRun.startedAt)}
              </Text>
              <Text as="p">{selectedRun.summary}</Text>
            </CardBody>
          </Card>
        ) : (
          <Text as="p" size="sm" className="run-details-placeholder">
            Select a run to see what happened.
          </Text>
        )}
      </section>
    </main>
  );
}
