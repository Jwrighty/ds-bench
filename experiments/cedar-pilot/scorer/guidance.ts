/**
 * Which decisive sentences reached the agent, read from what its tools
 * returned. Rules: ../SCORING.md, "Exposure".
 */
export type Phrase = { id: string; text: string; kind: "use this when" | "use something else" | "name bridge"; in: string[] };

/** `in` is where the sentence exists. tests/guidance.test.ts checks it against the built conditions. */
export const PHRASES: Record<string, Phrase[]> = {
  "t1-settings": [],
  "t2-destructive": [
    { id: "dialog-when", text: "Confirming a destructive or irreversible action before it runs", kind: "use this when", in: ["B", "C"] },
  ],
  "t3-name-mismatch": [
    { id: "stat-kpi", text: "Showing a dashboard KPI with label, value, and trend delta", kind: "name bridge", in: ["B", "C"] },
  ],
  "t4-overlay": [
    { id: "popover-when", text: "Showing interactive controls or supporting actions next to their trigger", kind: "use this when", in: ["B", "C"] },
    { id: "dialog-not", text: "Anchored, dismissible content next to a trigger", kind: "use something else", in: ["B"] },
    { id: "popover-not", text: "Requiring the user to acknowledge or complete a blocking task", kind: "use something else", in: ["B"] },
  ],
  "t5-binary-control": [
    { id: "switch-jsdoc", text: "Use Checkbox instead", kind: "use something else", in: ["A", "B"] },
    { id: "switch-not", text: "Selecting an option for later form submission or agreement", kind: "use something else", in: ["B"] },
    { id: "checkbox-not", text: "A setting takes effect immediately when toggled", kind: "use something else", in: ["B"] },
    { id: "switch-when", text: "A binary setting takes effect immediately when changed", kind: "use this when", in: ["B", "C"] },
    { id: "settings-template", text: "Separating immediate settings such as switches from form settings", kind: "use this when", in: ["B", "C"] },
  ],
};

const flat = (text: string) => text.replace(/\s+/g, " ");

/** Text every tool returned to the agent. Its own writing is not included. */
export function toolResults(events: any[]): string {
  return flat(events.filter((e) => e.type === "user" && Array.isArray(e.message?.content))
    .flatMap((e) => e.message.content.filter((b: any) => b.type === "tool_result"))
    .flatMap((b: any) => (Array.isArray(b.content) ? b.content.map((c: any) => c.text ?? "") : [b.content ?? ""]))
    .join("\n"));
}

export function guidanceSeen(task: string, events: any[]): Record<string, boolean> {
  const text = toolResults(events);
  return Object.fromEntries((PHRASES[task] ?? []).map((p) => [p.id, text.includes(flat(p.text))]));
}
