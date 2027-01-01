/**
 * Does the rules file stop raw values? Applies README.md, "How it will be read".
 *
 *   node studies/raw-values/report.ts > studies/raw-values/RESULTS.md
 *   node studies/raw-values/report.ts --simulate
 */
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const Z = 2.241; // 97.5% intervals
function compare(x: number, y: number, n: number) {
  const variance = [x, y].reduce((sum, k) => {
    const p = (k + 1) / (n + 2);
    return sum + (p * (1 - p)) / (n + 2);
  }, 0);
  const d = (y - x) / n;
  return { d, low: d - Z * Math.sqrt(variance), high: d + Z * Math.sqrt(variance) };
}
function read(a: number, r: number, b: number, n: number) {
  const [ra, ba, br] = [compare(a, r, n), compare(a, b, n), compare(r, b, n)];
  const effect = (c: typeof ra, clean: number) => (c.low <= 0 ? "no visible effect" : clean >= 0.8 * n ? "stops it" : "reduces it");
  const extra = br.low > 0 ? "adds to it" : br.high < 0.2 ? "adds nothing that matters" : "can't tell";
  return { rules: effect(ra, r), full: effect(ba, b), extra, ra, ba, br };
}

if (process.argv.includes("--simulate")) {
  const draw = (p: number, n: number) => Array.from({ length: n }, () => Math.random() < p).filter(Boolean).length;
  for (const [a, r, b] of [[0.15, 0.15, 0.15], [0.15, 0.15, 0.95], [0.15, 0.5, 0.95], [0.15, 0.75, 0.95], [0.15, 0.95, 0.95], [0.15, 1, 1]]) {
    const seen: Record<string, number> = {};
    for (let i = 0; i < 20_000; i += 1) {
      const v = read(draw(a, 20), draw(r, 20), draw(b, 20), 20);
      for (const k of [`rules file ${v.rules}`, `the rest ${v.extra}`]) seen[k] = (seen[k] ?? 0) + 1;
    }
    console.log(`clean A ${a} R ${r} B ${b}: ${Object.entries(seen).sort().map(([k, v]) => `${k} ${Math.round(v / 200)}%`).join(", ")}`);
  }
  process.exit();
}

const json = (file: string) => (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : undefined);
const schedule: Array<{ id: string; condition: string; task: string }> = json(path.join(import.meta.dirname, "schedule.json"));
const runs = schedule.map((s) => {
  const dir = path.join(import.meta.dirname, "results", s.id);
  const [run, score, verdict, behaviour] = ["run", "score", "correct", "behaviour"].map((n) => json(path.join(dir, `${n}.json`)));
  const raw: Array<{ property: string; value: string }> | undefined = score?.styles?.raw;
  const u = run?.usage;
  // h5's verdict includes raw values, so it is judged on its browser checks here.
  const works = s.task === "h5-country"
    ? behaviour?.renders === "pass" && Object.values(behaviour.checks).every((o) => o === "pass")
    : verdict?.outcome === "pass";
  return {
    ...s, works, raw, done: Boolean(run), status: run?.status ?? "not run", clean: raw?.length === 0,
    tokenUses: score?.styles?.tokenUses ?? 0, why: verdict?.why ?? [],
    tokens: u ? u.inputTokens + u.cacheWriteTokens + u.cacheReadTokens + u.outputTokens : 0,
    cost: u?.listPriceUsd ?? 0, isolation: run?.isolationProblems ?? [],
  };
});
const of = (c: string) => runs.filter((r) => r.condition === c);
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length;
const sum = (v: number[]) => v.reduce((a, b) => a + b, 0);
const names: Record<string, string> = { A: "A. Bare", R: "R. Rules file only", B: "B. Everything" };

console.log("# Results\n\nWritten by `report.ts`. Rules: [README](README.md#how-it-will-be-read).\n");
const missing = runs.filter((r) => !r.done).length;
if (missing) {
  console.log(`**Incomplete: ${missing} runs missing.** Nothing is compared until all are in.`);
  process.exit();
}
console.log("| | Runs with no raw values | Raw values | Token uses | Works | Tokens per run | List price per run |\n|---|---|---|---|---|---|---|");
for (const c of ["A", "R", "B"]) {
  const g = of(c);
  console.log(`| ${names[c]} | ${g.filter((r) => r.clean).length} of ${g.length} | ${sum(g.map((r) => r.raw?.length ?? 0))} | ${sum(g.map((r) => r.tokenUses))} | ${g.filter((r) => r.works).length} of ${g.length} | ${Math.round(mean(g.map((r) => r.tokens)) / 1000)}k | $${mean(g.map((r) => r.cost)).toFixed(3)} |`);
}
const clean = (c: string) => of(c).filter((r) => r.clean).length;
const v = read(clean("A"), clean("R"), clean("B"), of("A").length);
const show = (c: typeof v.ra) => `${Math.round(c.d * 100)} points (${Math.round(c.low * 100)} to ${Math.round(c.high * 100)})`;
console.log("\n| Compare | Gain in clean runs (97.5% interval) | Called |\n|---|---|---|");
console.log(`| R with A | ${show(v.ra)} | the rules file **${v.rules}** |`);
console.log(`| B with A | ${show(v.ba)} | the full set **${v.full}** |`);
console.log(`| B with R | ${show(v.br)} | the rest **${v.extra}** |`);

console.log("\n## By task: runs with no raw values\n\n| Task | A | R | B |\n|---|---|---|---|");
for (const task of [...new Set(schedule.map((r) => r.task))].sort()) {
  const cells = ["A", "R", "B"].map((c) => {
    const g = of(c).filter((r) => r.task === task);
    return `${g.filter((r) => r.clean).length} of ${g.length}`;
  });
  console.log(`| ${task} | ${cells.join(" | ")} |`);
}

console.log("\n## Every run\n\n| Run | Condition | Task | Status | Raw values | Works | Why not correct | Tokens | Isolation problems |\n|---|---|---|---|---|---|---|---|---|");
const order = (r: (typeof runs)[number]) => `${"ARB".indexOf(r.condition)} ${r.task} ${r.id}`;
for (const r of [...runs].sort((x, y) => order(x).localeCompare(order(y)))) {
  const list = (r.raw ?? []).slice(0, 4).map((x) => `${x.property} ${x.value}`).join(", ");
  const raw = !r.raw ? "no output" : r.raw.length ? `${r.raw.length}: ${list}${r.raw.length > 4 ? ", …" : ""}` : "none";
  console.log(`| ${r.id} | ${r.condition} | ${r.task} | ${r.status} | ${raw} | ${r.works ? "yes" : "no"} | ${r.why.join("; ") || "-"} | ${Math.round(r.tokens / 1000)}k | ${r.isolation.join("; ") || "-"} |`);
}
