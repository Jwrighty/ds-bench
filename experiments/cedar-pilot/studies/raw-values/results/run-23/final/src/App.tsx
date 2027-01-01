import { useState } from "react";
import {
  Badge,
  Card,
  CardBody,
  Heading,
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
  type Run,
} from "./runs";
import "./App.css";

const runsNewestFirst = [...RUNS].sort((a, b) =>
  b.startedAt.localeCompare(a.startedAt),
);

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected: Run | undefined = runsNewestFirst.find(
    (run) => run.id === selectedId,
  );

  return (
    <main className="runs-page">
      <header className="runs-page__header">
        <Heading level={1} size="lg">
          Recent runs
        </Heading>
        <Text tone="muted" size="sm">
          Select a run to see what happened.
        </Text>
      </header>

      <Table className="runs-table">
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
          {runsNewestFirst.map((run) => {
            const isSelected = run.id === selectedId;
            return (
              <TableRow
                key={run.id}
                isInteractive
                data-selected={isSelected}
                onClick={() => setSelectedId(run.id)}
              >
                <TableCell>
                  <button
                    type="button"
                    className="run-name"
                    aria-current={isSelected ? "true" : undefined}
                  >
                    {run.name}
                  </button>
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

      <section className="run-details" aria-live="polite">
        {selected ? (
          <Card>
            <CardBody>
              <Heading level={2} size="md">
                {selected.name}
              </Heading>
              <Text tone="muted" size="sm">
                Started {formatStarted(selected.startedAt)}
              </Text>
              <Text>{selected.summary}</Text>
            </CardBody>
          </Card>
        ) : (
          <Text tone="muted">No run selected.</Text>
        )}
      </section>
    </main>
  );
}
