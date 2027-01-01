import { useToast } from "@jwrighty/cedar-react";

import { applyRunTag, applyRunTagToMany } from "../lib/runs-store";

/** Add or remove one tag on one run, and say so. */
export function useTagRun() {
  const toast = useToast();
  return (id: string, tag: string, op: "add" | "remove") => {
    applyRunTag({ id, tag, op });
    toast.success({ title: "Tag updated" });
  };
}

/** Add one tag to many runs at once, and report how many changed. */
export function useTagRuns() {
  const toast = useToast();
  return (ids: readonly string[], tag: string) => {
    const changed = applyRunTagToMany({ ids, tag });
    toast.success({
      title:
        changed === 0
          ? "Selected runs already have this flag"
          : `Flagged ${changed} ${changed === 1 ? "run" : "runs"}`,
    });
    return changed;
  };
}
