import { useToast } from "@jwrighty/cedar-react";

import { addTagToRuns, applyRunTag } from "../lib/runs-store";

export const FLAG_TAG = "flagged";

/** Add or remove one tag on one run, and say so. */
export function useTagRun() {
  const toast = useToast();
  return (id: string, tag: string, op: "add" | "remove") => {
    applyRunTag({ id, tag, op });
    toast.success({ title: "Tag updated" });
  };
}

/** Flag several runs, and say how many were newly flagged. */
export function useFlagRuns() {
  const toast = useToast();
  return (ids: Iterable<string>) => {
    const count = addTagToRuns(ids, FLAG_TAG);
    toast.success({
      title:
        count === 0
          ? "Selected runs were already flagged"
          : `Flagged ${count} ${count === 1 ? "run" : "runs"}`,
    });
  };
}
