import { useState } from "react";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
  Stack,
} from "@jwrighty/cedar-react";
import {
  RUNS,
  STATUS_BADGE,
  STATUS_LABEL,
  formatCost,
  formatDuration,
  formatStarted,
  type Run,
} from "./runs";
import "./RunsScreen.css";

export default function RunsScreen() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected: Run | undefined = RUNS.find((run) => run.id === selectedId);

  return (
    <Stack gap="lg" className="runs-screen">
      <Heading level={1} size="xl">
        Recent runs
      </Heading>

      <Card>
        <CardHeader>
          <Text size="sm" tone="muted">
            Select a run to see its details.
          </Text>
        </CardHeader>
        <CardBody>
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
              {RUNS.map((run) => {
                const isSelected = run.id === selectedId;
                const select = () => setSelectedId(run.id);
                return (
                  <TableRow
                    key={run.id}
                    isInteractive
                    data-selected={isSelected || undefined}
                    onClick={select}
                  >
                    <TableCell>
                      <button
                        type="button"
                        className="runs-table__name"
                        aria-current={isSelected ? "true" : undefined}
                        onClick={(event) => {
                          // The row handles the click; don't run it twice.
                          event.stopPropagation();
                          select();
                        }}
                      >
                        {run.name}
                      </button>
                    </TableCell>
                    <TableCell>
                      <Badge status={STATUS_BADGE[run.status]} size="sm">
                        {STATUS_LABEL[run.status]}
                      </Badge>
                    </TableCell>
                    <TableCell align="end" isNumeric>
                      {formatDuration(run.durationSeconds)}
                    </TableCell>
                    <TableCell align="end" isNumeric>
                      {formatCost(run.costCents)}
                    </TableCell>
                  </TableRow>
                );
              })}
            </tbody>
          </Table>
        </CardBody>
      </Card>

      <Card aria-live="polite">
        <CardHeader>
          <Heading level={2} size="sm">
            Run details
          </Heading>
        </CardHeader>
        <CardBody>
          {selected ? (
            <Stack gap="sm">
              <Heading level={3} size="md">
                {selected.name}
              </Heading>
              <Text size="sm" tone="muted">
                Started {formatStarted(selected.startedAt)}
              </Text>
              <Text>{selected.summary}</Text>
            </Stack>
          ) : (
            <Text tone="muted">No run selected.</Text>
          )}
        </CardBody>
      </Card>
    </Stack>
  );
}
