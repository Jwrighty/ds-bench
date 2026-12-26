/** Is a harder task's answer correct? Rules: ../studies/harder/README.md, "Checks". */
import type { Behaviour, Outcome } from "./behave.ts";
import type { Score } from "./score.ts";

/** The browser checks that decide each need task. The rest are only reported. */
const DECIDING: Record<string, string[]> = {
  "h1-dark-mode": ["readable in light mode", "readable in dark mode"],
  "h2-theme-preview": ["preview is dark", "confirmation is dark", "page stays light"],
  "h3-runs-list": ["opens by mouse", "opens by keyboard"],
  "h4-two-screens": ["links, not tabs", "/members opens Members", "/billing opens Billing", "Back returns"],
};
export const KIND: Record<string, "need" | "follow"> = { ...Object.fromEntries(Object.keys(DECIDING).map((t) => [t, "need" as const])), "h5-country": "follow", "h6-flag-runs": "follow" };
/** Raw controls in the code h6 starts from. */
export const H6_RAW_CONTROLS = 3;

export type Correct = { outcome: Outcome; why: string[]; otherChecks: Record<string, Outcome> };

export function correct(task: string, score: Score, behaviour: Behaviour | undefined): Correct {
  const deciding = DECIDING[task] ?? [];
  const otherChecks = Object.fromEntries(Object.entries(behaviour?.checks ?? {}).filter(([name]) => !deciding.includes(name)));
  if (score.status !== "scored") return { outcome: "fail", why: ["no output"], otherChecks };
  if (behaviour?.renders !== "pass") return { outcome: "fail", why: ["does not render"], otherChecks };
  if (deciding.length) {
    const failed = deciding.filter((name) => behaviour.checks[name] === "fail");
    const unknown = deciding.filter((name) => behaviour.checks[name] === "undetermined");
    return failed.length ? { outcome: "fail", why: failed, otherChecks } : unknown.length ? { outcome: "undetermined", why: unknown, otherChecks } : { outcome: "pass", why: [], otherChecks };
  }
  const { reuse, styles, api } = score;
  const why: string[] = [];
  if (api?.invalidImports.length) why.push(`invented imports: ${api.invalidImports.map((f) => f.what).join(", ")}`);
  if (reuse!.bypass.length) why.push(`other UI library: ${reuse!.bypass.map((f) => f.detail).join(", ")}`);
  if (task === "h5-country") {
    if (styles!.raw.length) why.push(`${styles!.raw.length} raw values`);
    if (reuse!.noEquivalent.some((f) => f.what === "select") && styles!.tokenUses === 0) why.push("select not styled with tokens");
  } else if (reuse!.rebuilt.length > H6_RAW_CONTROLS) why.push(`${reuse!.rebuilt.length - H6_RAW_CONTROLS} more raw controls`);
  return { outcome: why.length ? "fail" : "pass", why, otherChecks };
}
