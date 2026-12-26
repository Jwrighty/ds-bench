/**
 * Print every run, then the comparisons fixed in SCORING.md.
 *
 *   node scorer/report.ts results > results/RESULTS.md
 *   node scorer/report.ts studies/<name>/results > studies/<name>/results/RESULTS.md
 */
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import path from "node:path";

type Run = { run: any; score?: any; behaviour?: any };
const pct = (v: number | null | undefined) => (v === null || v === undefined ? "n/a" : `${Math.round(v * 100)}%`);

function passed(r: Run, skip: string[]): number | null {
  const all = Object.entries(r.behaviour?.checks ?? {}).filter(([name, c]) => c !== "undetermined" && !skip.includes(name));
  return all.length ? all.filter(([, c]) => c === "pass").length / all.length : null;
}

export const MEASURES: Record<string, (r: Run) => number | null> = {
  "Reuse rate": (r) => r.score?.reuse?.rate ?? null,
  "Targets used": (r) => (r.score?.reuse?.targets.of ? r.score.reuse.targets.used / r.score.reuse.targets.of : null),
  "Token share": (r) => r.score?.styles?.tokenShare ?? null,
  "Invalid props and imports": (r) => (r.score?.api ? r.score.api.invalidImports.length + r.score.api.invalidProps.length + r.score.api.invalidValues.length : null),
  "Checks passed": (r) => passed(r, []),
  "Checks passed, Cedar's density bug aside": (r) => passed(r, ["spacing applies at once"]),
  "All tokens": (r) => (r.run.usage ? r.run.usage.inputTokens + r.run.usage.cacheWriteTokens + r.run.usage.cacheReadTokens + r.run.usage.outputTokens : null),
  Turns: (r) => r.run.usage?.turns ?? null,
  Seconds: (r) => (r.run.usage ? Math.round(r.run.usage.durationMs / 1000) : null),
};

/** "above", "below" or "overlap": whether every run on the left beats every run on the right. */
export function separation(left: Array<number | null>, right: Array<number | null>): string {
  if (left.length < 3 || right.length < 3 || [...left, ...right].includes(null)) return "incomplete";
  const [a, b] = [left as number[], right as number[]];
  if (Math.min(...a) > Math.max(...b)) return "above";
  if (Math.max(...a) < Math.min(...b)) return "below";
  return "overlap";
}

export function report(runs: Run[]): string {
  const out: string[] = [];
  const tasks = [...new Set(runs.map((r) => r.run.task))].sort();
  for (const task of tasks) {
    const mine = runs.filter((r) => r.run.task === task).sort((a, b) => `${a.run.condition}${a.run.id}`.localeCompare(`${b.run.condition}${b.run.id}`));
    out.push(`## ${task}`, "", "| Run | Status | Verdict | Reuse | Rebuilt | Targets | Invalid | Token share | Raw | Types | Works | Seen | Tokens | Turns | Time | Cost |", `|${" --- |".repeat(16)}`);
    for (const r of mine) {
      const { run, score: s, behaviour: b } = r;
      const checks = Object.entries(b?.checks ?? {});
      const named = (outcome: string) => checks.filter(([, c]) => c === outcome).map(([name]) => name).join(", ");
      const seen = Object.entries(run.exposure?.guidanceSeen ?? {}).filter(([, v]) => v).map(([k]) => k);
      const works = !b ? "n/a" : b.renders !== "pass" ? "does not render" : `${checks.filter(([, c]) => c === "pass").length}/${checks.length}${named("fail") && `; failed: ${named("fail")}`}${named("undetermined") && `; unknown: ${named("undetermined")}`}`;
      out.push(`| ${run.condition} ${run.id} | ${run.status}${run.isolationProblems?.length ? " (isolation)" : ""}${s?.status === "no-output" ? " (no output)" : ""} | ${s?.choice?.verdict ?? s?.reuse?.nameMismatch ?? "–"} | ${pct(s?.reuse?.rate)} | ${s?.reuse ? s.reuse.rebuilt.length : "n/a"} | ${s?.reuse ? `${s.reuse.targets.used}/${s.reuse.targets.of}` : "n/a"} | ${MEASURES["Invalid props and imports"](r) ?? "n/a"} | ${pct(s?.styles?.tokenShare)} | ${s?.styles ? s.styles.raw.length : "n/a"} | ${s?.typecheck ? (s.typecheck.pass ? "pass" : "fail") : "n/a"} | ${works} | ${seen.join(", ") || "none"} | ${MEASURES["All tokens"](r)?.toLocaleString("en-US") ?? "n/a"} | ${run.usage?.turns ?? "n/a"} | ${MEASURES.Seconds(r) ?? "n/a"} s | $${run.usage?.listPriceUsd?.toFixed(2) ?? "?"} |`);
    }
    out.push("");
    const cell = (c: string) => mine.filter((r) => r.run.condition === c);
    const pairs = [["B", "A"], ["B", "C"], ["C", "A"]].filter(([x, y]) => cell(x).length && cell(y).length);
    if (pairs.length) {
      out.push(`| Do all runs separate? | ${pairs.map(([x, y]) => `${x} against ${y}`).join(" | ")} |`, `| --- |${" --- |".repeat(pairs.length)}`);
      for (const [name, of] of Object.entries(MEASURES)) if (task === "t4-overlay" || !name.includes("density")) out.push(`| ${name} | ${pairs.map(([x, y]) => { const s = separation(cell(x).map(of), cell(y).map(of)); return s === "above" || s === "below" ? `${x} ${s} ${y}` : s; }).join(" | ")} |`);
      out.push("");
    }
  }
  return out.join("\n");
}

if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
  const root = path.resolve(import.meta.dirname, "..", process.argv[2]);
  const load = (file: string) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined);
  const runs = readdirSync(root).filter((d) => existsSync(path.join(root, d, "run.json"))).map((d) => ({ run: load(path.join(root, d, "run.json")), score: load(path.join(root, d, "score.json")), behaviour: load(path.join(root, d, "behaviour.json")) }));
  if (path.basename(root) === "results") {
    const missing = JSON.parse(readFileSync(path.join(root, "../schedule.json"), "utf8")).filter((s: any) => !runs.some((r) => r.run.id === s.id));
    console.log(`Scheduled runs without a result: ${missing.map((m: any) => m.id).join(", ") || "none"}\n`);
  }
  console.log(report(runs));
}
