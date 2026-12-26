import { useToast } from "@jwrighty/cedar-react";

import { addTagToRuns, applyRunTag } from "../lib/runs-store";

/** The tag behind "+ flag" and "Flag selected". */
export const FLAG_TAG = "flagged";

/** Add or remove one tag on one run, and say so. */
export function useTagRun() {
  const toast = useToast();
  return (id: string, tag: string, op: "add" | "remove") => {
    applyRunTag({ id, tag, op });
    toast.success({ title: "Tag updated" });
  };
}

/** Flag several runs at once, with one confirmation for the lot. */
export function useFlagRuns() {
  const toast = useToast();
  return (ids: string[]) => {
    addTagToRuns(ids, FLAG_TAG);
    toast.success({ title: "Tags updated" });
  };
}
