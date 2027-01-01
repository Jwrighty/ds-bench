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

/** Add the flag to many runs at once, and say how many changed. */
export function useFlagRuns() {
  const toast = useToast();
  return (ids: string[]) => {
    const flagged = applyRunTags({ ids, tag: "flagged" });
    toast.success({
      title:
        flagged === 0
          ? "Selected runs are already flagged"
          : `Flagged ${flagged} ${flagged === 1 ? "run" : "runs"}`,
    });
  };
}
