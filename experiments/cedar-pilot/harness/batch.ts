/**
 * Run a study's schedule in order, one run at a time, within a usage allowance.
 *
 *   node harness/batch.ts --work <dir> --study studies/<name> --approved
 *
 * Runs already on disk are skipped, never repeated. Stops before a run that
 * would start with too much of the allowance used, and after any run that
 * doesn't complete, so a limit can't quietly fail the rest. Start it again to go on.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const { values: args } = parseArgs({ options: { work: { type: "string" }, study: { type: "string" }, approved: { type: "boolean" }, limit: { type: "string", default: "0.8" } } });
if (!args.work || !args.study || !args.approved) throw new Error("usage: batch.ts --work <dir> --study studies/<name> --approved");
const study = path.join(import.meta.dirname, "..", args.study);
const schedule: Array<{ id: string }> = JSON.parse(readFileSync(path.join(study, "schedule.json"), "utf8"));

/** Share of each allowance window used, as last reported during the run. */
function used(id: string): Record<string, number> {
  const events = readFileSync(path.join(study, "results", id, "transcript.jsonl"), "utf8").split("\n").filter((l) => l.includes('"rate_limit_event"')).map((l) => JSON.parse(l));
  const windows = events.at(-1)?.rate_limit_info?.unifiedWindows ?? {};
  return Object.fromEntries(Object.entries(windows).map(([name, w]: [string, any]) => [name, w.utilization]));
}

for (const { id } of schedule) {
  if (existsSync(path.join(study, "results", id))) continue;
  const run = spawnSync(process.execPath, [path.join(import.meta.dirname, "run.ts"), "--work", args.work, "--study", args.study, "--scheduled", id, "--out", "results", "--approved"], { encoding: "utf8" });
  console.log(run.stdout.trim().split("\n").at(-1), run.status ? run.stderr.slice(-600) : "");
  const file = path.join(study, "results", id, "run.json");
  const status = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).status : "nothing saved";
  if (run.status || status !== "completed") { console.log(`STOPPED: ${id} ${status}`); process.exit(1); }
  const share = used(id);
  console.log(`  allowance used: ${JSON.stringify(share)}`);
  if (Object.values(share).some((u) => u >= Number(args.limit))) { console.log(`PAUSED after ${id}: allowance`); process.exit(2); }
}
console.log("DONE");
