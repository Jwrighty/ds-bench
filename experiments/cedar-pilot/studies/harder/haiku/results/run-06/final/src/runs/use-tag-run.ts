import { useToast } from "@jwrighty/cedar-react";

import { addRunTag, applyRunTag } from "../lib/runs-store";

export const FLAG_TAG = "flagged";

/** Add or remove one tag on one run, and say so. */
export function useTagRun() {
  const toast = useToast();
  return (id: string, tag: string, op: "add" | "remove") => {
    applyRunTag({ id, tag, op });
    toast.success({ title: "Tag updated" });
  };
}

/** Flag several runs at once, and say how many. */
export function useFlagRuns() {
  const toast = useToast();
  return (ids: readonly string[]) => {
    if (ids.length === 0) return;
    addRunTag({ ids, tag: FLAG_TAG });
    toast.success({
      title: ids.length === 1 ? "Flagged 1 run" : `Flagged ${ids.length} runs`,
    });
  };
}
