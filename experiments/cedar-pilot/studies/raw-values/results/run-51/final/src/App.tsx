import { useState } from "react";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  Heading,
  Stack,
  StatusPill,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Text,
} from "@jwrighty/cedar-react";
import {
  RUNS,
  STATUS_LABEL,
  formatCost,
  formatDuration,
  formatStarted,
  type Run,
  type RunStatus,
} from "./runs";

const PILL_STATUS: Record<RunStatus, "running" | "success" | "error" | "neutral"> = {
  running: "running",
  succeeded: "success",
  failed: "error",
  cancelled: "neutral",
};

function RunDetails({ run }: { run: Run }) {
  return (
    <Card>
      <CardHeader>
        <Stack gap="sm">
          <Heading level={2} size="sm">
            {run.name}
          </Heading>
          <StatusPill status={PILL_STATUS[run.status]}>
            {STATUS_LABEL[run.status]}
          </StatusPill>
        </Stack>
      </CardHeader>
      <CardBody>
        <Stack gap="sm">
          <Text tone="muted">Started {formatStarted(run.startedAt)}</Text>
          <Text>{run.summary}</Text>
        </Stack>
      </CardBody>
    </Card>
  );
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedRun = RUNS.find((run) => run.id === selectedId) ?? null;

  return (
    <Stack gap="lg">
      <Heading level={1} size="md">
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
          {RUNS.map((run) => {
            const isSelected = run.id === selectedId;
            return (
              // The whole row is clickable for pointer users; the name button
              // below provides the keyboard and screen-reader path.
              <TableRow
                key={run.id}
                isInteractive
                onClick={() => setSelectedId(run.id)}
              >
                <TableCell>
                  <Button
                    variant={isSelected ? "secondary" : "ghost"}
                    size="sm"
                    onPress={() => setSelectedId(run.id)}
                  >
                    {run.name}
                  </Button>
                </TableCell>
                <TableCell>
                  <StatusPill status={PILL_STATUS[run.status]} size="sm">
                    {STATUS_LABEL[run.status]}
                  </StatusPill>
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

      {selectedRun ? (
        <RunDetails run={selectedRun} />
      ) : (
        <Text tone="muted">Select a run to see what happened.</Text>
      )}
    </Stack>
  );
}
