/**
 * Which tasks are hard enough? Applies README.md, "Choosing tasks by difficulty".
 *
 *   node studies/harder/difficulty.ts > studies/harder/difficulty/RESULTS.md
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { KIND } from "../../scorer/harder.ts";

const here = path.join(import.meta.dirname, "difficulty");
const json = (file: string) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined);
const schedule: Array<{ id: string; task: string }> = json(path.join(here, "schedule.json"));
const runs = schedule.map(({ id, task }) => {
  const dir = path.join(here, "results", id);
  const run = json(path.join(dir, "run.json"));
  const verdict = json(path.join(dir, "correct.json"));
  // A run that wrote nothing, or failed, isn't correct. It stays in the count.
  const outcome = !run ? "not run" : verdict?.outcome ?? "fail";
  return { id, task, outcome, status: run?.status ?? "not run", why: verdict?.why ?? [], other: Object.entries(verdict?.otherChecks ?? {}).filter(([, o]) => o !== "pass").map(([n, o]) => `${n} (${o})`), isolation: run?.isolationProblems ?? [] };
});
const done = runs.every((r) => r.outcome !== "not run");
const rows = Object.entries(KIND).map(([task, kind]) => {
  const own = runs.filter((r) => r.task === task);
  const right = own.filter((r) => r.outcome === "pass").length;
  const undecided = own.filter((r) => r.outcome === "undetermined").length;
  return { task, kind, right, undecided, of: own.length, keep: right <= 3 && undecided < 2 };
});
const need = rows.filter((r) => r.kind === "need" && r.keep).length;
console.log("# Difficulty test\n\nWritten by `difficulty.ts`. Bare agents only (condition A). Rules: [README](../README.md#choosing-tasks-by-difficulty).\n");
console.log("| Task | Kind | Right | Undecided | Result |\n|---|---|---|---|---|");
for (const r of rows) console.log(`| ${r.task} | ${r.kind} | ${r.right} of ${r.of} | ${r.undecided} | ${done ? (r.keep ? "keep" : "drop") : "incomplete"} |`);
if (done) console.log(`\n**${need} need tasks survive.** ${need < 3 ? "Fewer than 3, so the study stops here." : "Enough to go on."}`);
console.log("\n## Every run\n\n| Run | Task | Status | Correct | Why not | Other checks not passed | Isolation problems |\n|---|---|---|---|---|---|---|");
for (const r of runs) console.log(`| ${r.id} | ${r.task} | ${r.status} | ${r.outcome} | ${r.why.join("; ") || "-"} | ${r.other.join("; ") || "-"} | ${r.isolation.join("; ") || "-"} |`);
