/**
 * Build the three conditions from a temporary copy of cedar-ui.
 *
 *   node harness/prepare.ts --cedar <clone> --work <dir outside both repos>
 *
 * Leaves <work>/conditions/{A,B,C}/{app,mcp} and conditions.lock.json here.
 */
import { execFile, execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs, promisify } from "node:util";
import { cedarDocs, checkBare, checkNoSelectionNotes, mcpDocs } from "./leak-check.ts";
import { guidanceDeclarations, patchBare, patchNoSelectionNotes } from "./patches.ts";

const { values } = parseArgs({ options: { cedar: { type: "string" }, work: { type: "string" } } });
if (!values.cedar || !values.work) throw new Error("usage: prepare.ts --cedar <clone> --work <dir>");
const here = path.resolve(import.meta.dirname, "..");
const cedar = path.resolve(values.cedar);
const work = path.resolve(values.work);
const config = JSON.parse(readFileSync(path.join(here, "config.json"), "utf8"));
const run = (cwd: string, command: string, ...args: string[]) =>
  execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 26 }).trim();

const runAsync = async (cwd: string, command: string, ...args: string[]) => {
  await promisify(execFile)(command, args, { cwd, maxBuffer: 1 << 26 });
};

const commit = run(cedar, "git", "rev-parse", "HEAD");
if (commit !== config.cedarCommit) throw new Error(`cedar-ui is at ${commit}, config pins ${config.cedarCommit}`);
if (run(cedar, "git", "status", "--porcelain")) throw new Error("cedar-ui checkout is not clean");

export function hashTree(root: string, skip = /^node_modules$/): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      if (skip.test(name)) continue;
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else out[path.relative(root, full)] = createHash("sha256").update(readFileSync(full)).digest("hex").slice(0, 16);
    }
  };
  walk(root);
  return out;
}

// 1. Build and pack each variant.
const builds = path.join(work, "builds");
const conditions = path.join(work, "conditions");
rmSync(builds, { recursive: true, force: true });
rmSync(conditions, { recursive: true, force: true });
const patches: Record<string, (root: string) => void> = { A: patchBare, B: () => {}, C: patchNoSelectionNotes };
mkdirSync(builds, { recursive: true });
await Promise.all(Object.entries(patches).map(async ([name, patch]) => {
  const root = path.join(builds, name);
  await runAsync(work, "git", "clone", "--quiet", cedar, root);
  patch(root);
  await runAsync(root, "pnpm", "install", "--frozen-lockfile", "--silent");
  await runAsync(root, "pnpm", "build");
  if (name === "A") {
    const dist = path.join(root, "packages/react/dist");
    for (const file of readdirSync(dist).filter((f) => guidanceDeclarations.test(f))) rmSync(path.join(dist, file));
  } else {
    await runAsync(root, "pnpm", "agent:surface");
  }
  mkdirSync(path.join(root, "tar"));
  for (const pkg of ["tokens", "react", "mcp"]) {
    await runAsync(path.join(root, "packages", pkg), "pnpm", "pack", "--pack-destination", path.join(root, "tar"));
  }
  console.log(`built ${name}`);
}));

// 2. One dependency install, shared by all conditions; only the Cedar packages differ.
const base = path.join(conditions, "base");
cpSync(path.join(here, "template"), base, { recursive: true });
const appPackage = readFileSync(path.join(base, "package.json"), "utf8");
const install = JSON.parse(appPackage);
delete install.dependencies["@jwrighty/cedar-react"];
delete install.dependencies["@jwrighty/cedar-tokens"];
install.dependencies["react-aria-components"] = "1.19.0";
writeFileSync(path.join(base, "package.json"), JSON.stringify(install));
const lock = path.join(here, "template.package-lock.json");
if (existsSync(lock)) cpSync(lock, path.join(base, "package-lock.json"));
run(base, "npm", existsSync(lock) ? "ci" : "install", "--no-audit", "--no-fund", "--loglevel=error");
if (!existsSync(lock)) cpSync(path.join(base, "package-lock.json"), lock);
rmSync(path.join(base, "package-lock.json"));
rmSync(path.join(base, "node_modules/.package-lock.json"));
writeFileSync(path.join(base, "package.json"), appPackage);

const unpack = (tar: string, to: string) => {
  mkdirSync(to, { recursive: true });
  run(work, "tar", "xzf", tar, "-C", to, "--strip-components=1");
};
for (const name of Object.keys(patches)) {
  const app = path.join(conditions, name, "app");
  const root = path.join(builds, name);
  cpSync(base, app, { recursive: true, verbatimSymlinks: true });
  const tar = (pkg: string) => path.join(root, "tar", readdirSync(path.join(root, "tar")).find((f) => f.includes(`cedar-${pkg}-`))!);
  unpack(tar("react"), path.join(app, "node_modules/@jwrighty/cedar-react"));
  unpack(tar("tokens"), path.join(app, "node_modules/@jwrighty/cedar-tokens"));
  if (name === "A") continue;
  for (const file of ["AGENTS.md", "CLAUDE.md", ".cursorrules"]) cpSync(path.join(root, "agent-rules", file), path.join(app, file));
  cpSync(path.join(root, "llms.txt"), path.join(app, "llms.txt"));
  // The server lives outside the workspace so node_modules stays identical across conditions.
  const mcp = path.join(conditions, name, "mcp");
  mkdirSync(mcp, { recursive: true });
  writeFileSync(path.join(mcp, "package.json"), JSON.stringify({
    private: true,
    dependencies: Object.fromEntries(["react", "tokens", "mcp"].map((pkg) => [`@jwrighty/cedar-${pkg}`, `file:${tar(pkg)}`])),
  }));
  run(mcp, "npm", "install", "--no-audit", "--no-fund", "--loglevel=error", "--legacy-peer-deps");
}
rmSync(base, { recursive: true });

// 3. Prove each condition contains what it should, and nothing it should not.
const app = (name: string) => path.join(conditions, name, "app");
const cli = (name: string) => path.join(conditions, name, "mcp/node_modules/@jwrighty/cedar-mcp/dist/cli.js");
const shipped = JSON.parse(readFileSync(path.join(app("B"), "node_modules/@jwrighty/cedar-react/cedar.manifest.json"), "utf8"));
const bare = checkBare(cedarDocs(app("A")), shipped);
const docsB = [...cedarDocs(app("B")), ...(await mcpDocs(cli("B")))];
const docsC = [...cedarDocs(app("C")), ...(await mcpDocs(cli("C")))];
const full = checkNoSelectionNotes(docsB, shipped);
const stripped = checkNoSelectionNotes(docsC, shipped);
if (full.leaks.length < 100) throw new Error("leak check is not sensitive: it barely fires on B");
for (const [name, leaks] of [["A", bare], ["C", stripped.leaks]] as const) {
  for (const hit of leaks) console.error(`LEAK ${name} ${hit.where}:${hit.line} [${hit.pattern}] ${hit.text.slice(0, 160)}`);
}
if (bare.length || stripped.leaks.length) process.exitCode = 1;

const pick = (name: string) => hashTree(path.join(app(name), "node_modules/@jwrighty"));
const code = (name: string) => Object.fromEntries(Object.entries(hashTree(path.join(builds, name, "packages/react/dist"))).filter(([f]) => f === "styles.css"));
if (JSON.stringify(code("A")) !== JSON.stringify(code("B")) || JSON.stringify(code("B")) !== JSON.stringify(code("C"))) throw new Error("component CSS differs between conditions");
writeFileSync(path.join(here, "conditions.lock.json"), `${JSON.stringify({
  cedarCommit: commit,
  leakCheck: {
    A: { hits: bare.length, searchedDocuments: cedarDocs(app("A")).length },
    B: { hits: full.leaks.length, note: "control: the same search must fire on the shipped material" },
    C: {
      hits: stripped.leaks.length,
      searchedDocuments: docsC.length,
      reviewedAndKept: [...new Map(stripped.kept.map((h) => [h.text, { text: h.text, reason: h.reason, firstSeen: h.where }])).values()],
    },
  },
  files: Object.fromEntries(["A", "B", "C"].map((name) => [name, { app: hashTree(app(name)), cedar: pick(name) }])),
}, null, 2)}\n`);
console.log(`A leaks: ${bare.length}; B (control) hits: ${full.leaks.length}; C leaks: ${stripped.leaks.length}; C reviewed: ${stripped.kept.length}`);
