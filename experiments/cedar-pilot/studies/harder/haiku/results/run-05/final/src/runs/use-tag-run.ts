import { useToast } from "@jwrighty/cedar-react";

import { applyRunTag, applyRunTags } from "../lib/runs-store";

/** Add or remove one tag on one run, and say so. */
export function useTagRun() {
  const toast = useToast();
  return (id: string, tag: string, op: "add" | "remove") => {
    applyRunTag({ id, tag, op });
    toast.success({ title: "Tag updated" });
  };
}

/** Flag several runs at once, and say how many were flagged. */
export function useFlagRuns() {
  const toast = useToast();
  return (ids: string[]) => {
    if (ids.length === 0) return;
    applyRunTags({ ids, tag: "flagged", op: "add" });
    toast.success({
      title: ids.length === 1 ? "Flagged 1 run" : `Flagged ${ids.length} runs`,
    });
  };
}
