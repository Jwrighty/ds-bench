import { useState } from "react";
import {
  Badge,
  Button,
  Card,
  Heading,
  Inline,
  Stack,
  Text,
} from "@jwrighty/cedar-react";
import type { BadgeProps } from "@jwrighty/cedar-react";
import "./App.css";
import {
  RUNS,
  STATUS_LABELS,
  formatCost,
  formatDuration,
  formatStartedAt,
  type RunStatus,
} from "./runs";

const STATUS_BADGE: Record<RunStatus, NonNullable<BadgeProps["status"]>> = {
  succeeded: "success",
  failed: "error",
  running: "running",
  cancelled: "neutral",
};

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = RUNS.find((run) => run.id === selectedId) ?? null;

  return (
    <Stack as="main" gap="lg" className="app">
      <Heading level={1} size="2xl">
        Recent runs
      </Heading>

      <section aria-label="Runs" className="runs">
        <div className="run-grid run-grid--head" aria-hidden="true">
          <Text as="span" size="sm" tone="muted" weight="medium">Run</Text>
          <Text as="span" size="sm" tone="muted" weight="medium">Status</Text>
          <Text as="span" size="sm" tone="muted" weight="medium" className="run-cell--numeric">Duration</Text>
          <Text as="span" size="sm" tone="muted" weight="medium" className="run-cell--numeric">Cost</Text>
        </div>

        <ul className="runs-list">
          {RUNS.map((run) => {
            const isSelected = run.id === selectedId;
            return (
              <li key={run.id}>
                <Button
                  variant="ghost"
                  size="md"
                  className="run-row"
                  data-selected={isSelected ? "true" : undefined}
                  aria-current={isSelected ? "true" : undefined}
                  onPress={() => setSelectedId(run.id)}
                >
                  <span className="run-grid">
                    <span className="run-cell run-cell--name">{run.name}</span>
                    <span className="run-cell">
                      <Badge status={STATUS_BADGE[run.status]} size="sm">
                        {STATUS_LABELS[run.status]}
                      </Badge>
                    </span>
                    <span className="run-cell run-cell--numeric">
                      {formatDuration(run.durationSeconds)}
                    </span>
                    <span className="run-cell run-cell--numeric">
                      {formatCost(run.costCents)}
                    </span>
                  </span>
                </Button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="run-details-title" className="run-details">
        {selected ? (
          <Card padding="lg">
            <Stack gap="sm">
              <Inline gap="sm">
                <Heading id="run-details-title" level={2} size="lg">
                  {selected.name}
                </Heading>
                <Badge status={STATUS_BADGE[selected.status]} size="sm">
                  {STATUS_LABELS[selected.status]}
                </Badge>
              </Inline>
              <Text as="p" size="sm" tone="muted">
                Started <time dateTime={selected.startedAt}>{formatStartedAt(selected.startedAt)}</time>
              </Text>
              <Text as="p">{selected.summary}</Text>
            </Stack>
          </Card>
        ) : (
          <>
            <Heading id="run-details-title" level={2} size="lg" className="visually-hidden">
              Run details
            </Heading>
            <Text as="p" tone="muted">
              Select a run to see what happened.
            </Text>
          </>
        )}
      </section>
    </Stack>
  );
}
