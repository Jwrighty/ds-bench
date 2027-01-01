import { useState } from "react";
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  Button,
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
  type Run,
} from "./runs";

const badgeStatus: Record<Run["status"], "success" | "running" | "error" | "neutral"> = {
  success: "success",
  running: "running",
  error: "error",
  cancelled: "neutral",
};

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = runs.find((run) => run.id === selectedId) ?? null;

  return (
    <Stack gap="lg">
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
          {runs.map((run) => (
            <TableRow
              key={run.id}
              isInteractive
              aria-current={run.id === selectedId ? "true" : undefined}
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
          ))}
        </tbody>
      </Table>

      {selected ? (
        <Card>
          <CardHeader>
            <Heading level={2} size="sm">
              {selected.name}
            </Heading>
          </CardHeader>
          <CardBody>
            <Stack gap="sm">
              <Text tone="muted">Started {formatStartedAt(selected.startedAt)}</Text>
              <Text>{selected.summary}</Text>
            </Stack>
          </CardBody>
        </Card>
      ) : (
        <Text tone="muted">Select a run to see its details.</Text>
      )}
    </Stack>
  );
}
