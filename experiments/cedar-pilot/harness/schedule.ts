/** Write the randomised run order. Same seed, same order. Usage: schedule.ts [studies/<name>] */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const here = path.resolve(import.meta.dirname, "..", process.argv[2] ?? ".");
const config = JSON.parse(readFileSync(path.join(here, "config.json"), "utf8"));

/** mulberry32 */
function random(seed: number): () => number {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const next = random(config.seed);
const runs = Object.entries(config.cells as Record<string, string[]>).flatMap(([condition, tasks]) =>
  tasks.flatMap((task) => Array.from({ length: config.repeats }, (_, i) => ({ condition, task, repeat: i + 1 }))),
);
for (let i = runs.length - 1; i > 0; i -= 1) {
  const j = Math.floor(next() * (i + 1));
  [runs[i], runs[j]] = [runs[j], runs[i]];
}
writeFileSync(path.join(here, "schedule.json"), `[\n${runs.map((run, i) => `  ${JSON.stringify({ id: `run-${String(i + 1).padStart(2, "0")}`, ...run })}`).join(",\n")}\n]\n`);
console.log(`${runs.length} runs`);
