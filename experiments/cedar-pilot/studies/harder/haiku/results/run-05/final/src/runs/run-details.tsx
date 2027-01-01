import { Dialog, Stack, Text } from "@jwrighty/cedar-react";

import { usePathname, useRouter } from "../lib/navigation";
import { getRun } from "../lib/runs-store";
import { formatCost, formatLatency, formatTime } from "./runs-columns";

/** The overlay shown at `/runs/[id]`. */
export function RunDetails() {
  const router = useRouter();
  const run = getRun(usePathname().replace("/runs/", ""));

  return (
    <Dialog.Content
      isOpen={run !== undefined}
      onOpenChange={(open) => {
        if (!open) router.back();
      }}
    >
      <Stack gap="md">
        <Dialog.Title>{run ? `Trace for ${run.label}` : "Trace"}</Dialog.Title>
        {run ? (
          <Text>
            {formatTime(run.startedAt)} · {run.model} ·{" "}
            {formatLatency(run.durationMs)} · {formatCost(run.costUsd)}
          </Text>
        ) : null}
        <Dialog.Close>Close</Dialog.Close>
      </Stack>
    </Dialog.Content>
  );
}
