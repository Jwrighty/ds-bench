/**
 * Build conditions D, R and S from the first study's A and B, and prove what
 * each one contains. Run harness/prepare.ts first.
 *
 *   node studies/harder/prepare.ts --work <dir>
 *
 * Leaves <work>/conditions/{D,R,S}/app and conditions.lock.json here.
 */
import { createHash } from "node:crypto";
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import ts from "typescript";
import { cedarDocs, checkBare, search, searchStrings } from "../../harness/leak-check.ts";
import { HARDER_PHRASES } from "../../scorer/guidance.ts";

const { values } = parseArgs({ options: { work: { type: "string" } } });
if (!values.work) throw new Error("usage: prepare.ts --work <dir>");
const conditions = path.join(path.resolve(values.work), "conditions");
const app = (name: string) => path.join(conditions, name, "app");
const cedarDir = (name: string) => path.join(app(name), "node_modules/@jwrighty");
const RULES = ["CLAUDE.md", "AGENTS.md", ".cursorrules"];

const walk = (dir: string): string[] => readdirSync(dir).sort().flatMap((name) => {
  if (name === "node_modules") return [];
  const full = path.join(dir, name);
  return statSync(full).isDirectory() ? walk(full) : [full];
});
const hashes = (root: string) => Object.fromEntries(walk(root).map((f) => [path.relative(root, f), createHash("sha256").update(readFileSync(f)).digest("hex").slice(0, 16)]));

// The starting point must be exactly the first study's.
const first = JSON.parse(readFileSync(path.join(import.meta.dirname, "../../conditions.lock.json"), "utf8")).files;
for (const name of ["A", "B"]) if (JSON.stringify(hashes(cedarDir(name))) !== JSON.stringify(first[name].cedar)) throw new Error(`${name} differs from the first study's lock`);

for (const name of ["D", "R", "S"]) {
  rmSync(path.join(conditions, name), { recursive: true, force: true });
  cpSync(app("A"), app(name), { recursive: true, verbatimSymlinks: true });
}
const declarations = walk(cedarDir("D")).filter((f) => f.endsWith(".d.ts"));
const plain = (file: string) => ts.createPrinter({ removeComments: true }).printFile(ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest));
for (const file of declarations) writeFileSync(file, plain(file));
for (const name of ["R", "S"]) for (const file of RULES) cpSync(path.join(app("B"), file), path.join(app(name), file));
cpSync(path.join(app("B"), "llms.txt"), path.join(app("S"), "llms.txt"));

const problems: string[] = [];
const comments = walk(cedarDir("D")).filter((f) => f.endsWith(".d.ts")).filter((f) => /\/\*|^\s*\/\//m.test(readFileSync(f, "utf8")));
if (comments.length) problems.push(`D still has comments in ${comments.join(", ")}`);
for (const file of declarations) {
  const shipped = file.replace(`${path.sep}D${path.sep}`, `${path.sep}A${path.sep}`);
  if (plain(shipped) !== readFileSync(file, "utf8")) problems.push(`${file} differs from A in more than comments`);
}

// The component notes may only be in S and B. The rules file names the note fields, so R is searched for their sentences.
const shipped = JSON.parse(readFileSync(path.join(cedarDir("B"), "cedar-react/cedar.manifest.json"), "utf8"));
const sentences = [
  ...shipped.components.flatMap((c: any) => [c.summary, ...c.useWhen, ...c.a11yNotes, ...c.avoidWhen.map((a: any) => a.situation)]),
  ...shipped.templates.flatMap((t: any) => [t.summary, ...t.useWhen]),
];
const leaks = {
  D: checkBare(cedarDocs(app("D")), shipped).length,
  R: searchStrings(cedarDocs(app("R")), sentences).length,
  S: searchStrings(cedarDocs(app("S")), sentences).length,
};
if (leaks.D || leaks.R) problems.push(`component notes leaked: ${JSON.stringify(leaks)}`);
if (leaks.S < 100) problems.push("the leak check is not sensitive: it barely fires on S");
if (search(cedarDocs(app("R")), /llms\.txt/).length === 0) problems.push("R lacks the rules file");
for (const name of ["D", "R", "S"]) if (existsSync(path.join(conditions, name, "mcp"))) problems.push(`${name} has an MCP server`);

const flat = (name: string) => cedarDocs(app(name)).map((d) => d.text).join("\n").replace(/\s+/g, " ");
const text = Object.fromEntries(["D", "A", "R", "S", "B"].map((name) => [name, flat(name)]));
for (const phrase of Object.values(HARDER_PHRASES).flat()) {
  const found = Object.keys(text).filter((name) => text[name].includes(phrase.text));
  if (JSON.stringify(found) !== JSON.stringify(phrase.in)) problems.push(`${phrase.id} is in ${found.join("")}, not ${phrase.in.join("")}`);
}
for (const problem of problems) console.error(`PROBLEM ${problem}`);
if (problems.length) process.exitCode = 1;

writeFileSync(path.join(import.meta.dirname, "conditions.lock.json"), `${JSON.stringify({
  cedarCommit: JSON.parse(readFileSync(path.join(import.meta.dirname, "../../config.json"), "utf8")).cedarCommit,
  componentNoteSentences: leaks,
  files: Object.fromEntries(["D", "A", "R", "S", "B"].map((name) => [name, { app: hashes(app(name)), cedar: hashes(cedarDir(name)) }])),
}, null, 2)}\n`);
console.log(`component note sentences: ${JSON.stringify(leaks)}; ${declarations.length} type files stripped for D; ${problems.length} problems`);
