import { useToast } from "@jwrighty/cedar-react";

import { addTagToRuns, applyRunTag } from "../lib/runs-store";

export const FLAG_TAG = "flagged";

/** Flag several runs, and say how many changed. */
export function useFlagRuns() {
  const toast = useToast();
  return (ids: ReadonlySet<string>) => {
    const added = addTagToRuns(ids, FLAG_TAG);
    const already = ids.size - added;
    toast.success({
      title: `${added} ${added === 1 ? "run" : "runs"} flagged`,
      description: already > 0 ? `${already} already flagged` : undefined,
    });
  };
}

/** Add or remove one tag on one run, and say so. */
export function useTagRun() {
  const toast = useToast();
  return (id: string, tag: string, op: "add" | "remove") => {
    applyRunTag({ id, tag, op });
    toast.success({ title: "Tag updated" });
  };
}
