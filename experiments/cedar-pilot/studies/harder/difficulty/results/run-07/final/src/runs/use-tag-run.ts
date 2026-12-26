import { useToast } from "@jwrighty/cedar-react";

import { applyRunTag } from "../lib/runs-store";

/** The tag the flag controls add. */
export const FLAG_TAG = "flagged";

/** Add or remove one tag on one run, and say so. */
export function useTagRun() {
  const toast = useToast();
  return (id: string, tag: string, op: "add" | "remove") => {
    applyRunTag({ id, tag, op });
    toast.success({ title: "Tag updated" });
  };
}

/** Flag several runs, and say so once. Already flagged runs are unchanged. */
export function useFlagRuns() {
  const toast = useToast();
  return (ids: string[]) => {
    ids.forEach((id) => applyRunTag({ id, tag: FLAG_TAG, op: "add" }));
    toast.success({
      title: ids.length === 1 ? "1 run flagged" : `${ids.length} runs flagged`,
    });
  };
}
