/**
 * Run one tested agent and save everything about it.
 *
 *   node harness/run.ts --work <dir> --condition A --task t1-settings --id dry-A --out dry-run
 *   node harness/run.ts --work <dir> --condition B --probe --id probe-B --out probes
 *   node harness/run.ts --work <dir> --scheduled run-01 --out results --approved
 *
 * --study studies/<name> reads that folder's config.json and schedule.json, and
 * writes --out inside it. Without it, the first study's files are used.
 *
 * A study can bring its own tickets, starting code and conditions.lock.json:
 * "material" in its config names the folder that holds them.
 *
 * --probe launches the same way but asks what instructions the agent was given.
 */
import { spawn } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { cpSync, createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { behave } from "../scorer/behave.ts";
import { KIND, correct } from "../scorer/harder.ts";
import { guidanceSeen } from "../scorer/guidance.ts";
import { score } from "../scorer/score.ts";

const { values: args } = parseArgs({ options: {
  work: { type: "string" }, condition: { type: "string" }, task: { type: "string" }, id: { type: "string" },
  out: { type: "string" }, scheduled: { type: "string" }, approved: { type: "boolean" }, study: { type: "string", default: "." }, probe: { type: "boolean" },
} });
const here = path.resolve(import.meta.dirname, "..");
const repo = path.resolve(here, "../..");
const read = (name: string) => readFileSync(path.join(here, name), "utf8");
const study = path.join(here, args.study);
const config = JSON.parse(readFileSync(path.join(study, "config.json"), "utf8"));
const material = path.join(here, config.material ?? ".");
const own = (name: string) => readFileSync(path.join(material, name), "utf8");
if (args.scheduled) {
  if (!args.approved) throw new Error("Scheduled runs need --approved: the full set starts only after sign-off.");
  const run = JSON.parse(readFileSync(path.join(study, "schedule.json"), "utf8")).find((r: any) => r.id === args.scheduled);
  if (!run) throw new Error(`No ${args.scheduled} in ${args.study}/schedule.json`);
  Object.assign(args, { condition: run.condition, task: run.task, id: run.id });
}
if (args.probe) args.task = "probe";
const { condition, task, id } = args;
if (!args.work || !condition || !task || !id || !args.out) throw new Error("missing arguments; see the top of this file");
const work = realpathSync(args.work);
const out = path.join(study, args.out, id);
if (existsSync(out)) throw new Error(`${out} exists. Runs are never overwritten.`);

/** Session settings that would bring this machine's context into the tested agent. */
const REMOVE_ENV = ["CLAUDE_ADDITIONAL_DIRECTORIES", "CLAUDE_CODE_SYNC_SKILLS", "CLAUDE_CODE_SYNC_PLUGINS", "CLAUDE_CODE_REQUIRED_PLUGINS_HOLD", "CLAUDE_EFFORT", "CLAUDE_CODE_USER_EMAIL", "CLAUDE_AUTOCOMPACT_PCT_OVERRIDE", "CLAUDE_CODE_DEBUG", "CLAUDE_CODE_INCLUDE_PARTIAL_MESSAGES"];
const TOOLS = ["Read", "Edit", "Write", "Glob", "Grep"];

// The path is visible to the agent, so it must not name the condition or task.
const runDir = path.join(work, "runs", randomUUID().slice(0, 8));
const workspace = path.join(runDir, "app");
const template = path.join(work, "conditions", condition, "app");
if (workspace.startsWith(repo)) throw new Error("work dir must be outside the repo");
for (let dir = path.dirname(workspace); dir !== path.dirname(dir); dir = path.dirname(dir)) {
  for (const name of ["CLAUDE.md", "CLAUDE.local.md", "AGENTS.md", ".claude", ".mcp.json"]) {
    if (existsSync(path.join(dir, name))) throw new Error(`${path.join(dir, name)} could reach the tested agent`);
  }
}
mkdirSync(path.join(runDir, "config"), { recursive: true });
cpSync(template, workspace, { recursive: true, verbatimSymlinks: true });
mkdirSync(out, { recursive: true });
/** Code the task starts from. Most start from the empty template. */
const starter = path.join(material, "starters", task, "src");
const startsWith = existsSync(starter) ? starter : path.join(template, "src");
if (startsWith === starter) cpSync(starter, path.join(workspace, "src"), { recursive: true });

const hash = (root: string, skip: (rel: string) => boolean) => {
  const found: Record<string, string> = {};
  const walk = (dir: string) => {
    for (const name of readdirSync(dir)) {
      const full = path.join(dir, name);
      const rel = path.relative(root, full);
      if (skip(rel)) continue;
      if (statSync(full).isDirectory()) walk(full);
      else found[rel] = createHash("sha256").update(readFileSync(full)).digest("hex");
    }
  };
  walk(root);
  return found;
};
const outsideSrc = (rel: string) => rel === "src" || (rel.startsWith("node_modules") && rel !== "node_modules" && !rel.startsWith(path.join("node_modules", "@jwrighty")));
const before = hash(workspace, outsideSrc);
const expected = JSON.parse(own("conditions.lock.json")).files[condition].cedar as Record<string, string>;
const cedarHere = Object.entries(before).filter(([f]) => f.startsWith(path.join("node_modules", "@jwrighty"))).map(([f, h]) => [path.relative(path.join("node_modules", "@jwrighty"), f), h.slice(0, 16)]);
if (cedarHere.length !== Object.keys(expected).length || cedarHere.some(([f, h]) => expected[f] !== h)) throw new Error("Cedar packages differ from conditions.lock.json");

const prompt = args.probe
  ? "Without using tools: list the path of every instruction file you were given (such as CLAUDE.md) with its first heading, and the names of your tools. If you were given none, say NONE."
  : read("prompt.md").replace("{{TICKET}}", () => own(`tickets/${task}.md`)).trim();
const servers: Record<string, object> = {
  app: { command: process.execPath, args: [path.join(here, "harness/typecheck-server.ts"), workspace, path.join(template, "node_modules/typescript")] },
};
if (existsSync(path.join(work, "conditions", condition, "mcp"))) servers.cedar = { command: process.execPath, args: [path.join(work, "conditions", condition, "mcp/node_modules/@jwrighty/cedar-mcp/dist/cli.js")] };
const flags = [
  "--model", config.model, "--effort", config.effort,
  "--restricted", "--add-dir", workspace, "--setting-sources", "project", "--strict-mcp-config", "--disable-slash-commands",
  "--mcp-config", JSON.stringify({ mcpServers: servers }),
  "--tools", TOOLS.join(","), "--allowedTools", Object.keys(servers).map((name) => `mcp__${name}`).join(","),
  "--permission-mode", "acceptEdits", "--permission-prompts", "none",
  "--max-budget-usd", String(config.maxBudgetUsd), "--no-session-persistence",
  "--output-format", "stream-json", "--verbose",
];
const env: NodeJS.ProcessEnv = { ...process.env, CLAUDE_CONFIG_DIR: path.join(runDir, "config"), CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: "1" };
for (const name of REMOVE_ENV) delete env[name];

/** Signatures are opaque blobs; account details have no place in a repo. */
const personal = [process.env.CLAUDE_CODE_USER_EMAIL, process.env.CLAUDE_CODE_ACCOUNT_UUID, process.env.CLAUDE_CODE_ORGANIZATION_UUID, process.env.CLAUDE_CODE_REMOTE_SESSION_ID, process.env.CLAUDE_CODE_SESSION_ID].filter((v): v is string => Boolean(v && v.length > 6));
const redact = (line: string) => personal.reduce((text, value) => text.split(value).join("[redacted]"), line.replace(/"signature":"[^"]*"/g, '"signature":"[removed]"'));

const started = new Date();
const child = spawn("claude", ["-p", ...flags], { cwd: workspace, env, stdio: ["pipe", "pipe", "pipe"] });
child.stdin.end(prompt);
let raw = "";
let stderr = "";
child.stdout.on("data", (chunk) => { raw += chunk; });
child.stderr.on("data", (chunk) => { stderr += chunk; });
let timedOut = false;
const timer = setTimeout(() => { timedOut = true; child.kill("SIGTERM"); }, config.timeoutMinutes * 60_000);
const exitCode = await new Promise<number | null>((resolve) => child.on("close", resolve));
clearTimeout(timer);

const lines = raw.split("\n").filter(Boolean);
const transcript = createWriteStream(path.join(out, "transcript.jsonl"));
for (const line of lines) transcript.write(`${redact(line)}\n`);
transcript.end();
if (stderr) writeFileSync(path.join(out, "stderr.txt"), redact(stderr));
const events = lines.flatMap((line) => { try { return [JSON.parse(line)]; } catch { return []; } });
const init = events.find((e) => e.type === "system" && e.subtype === "init");
const result = events.findLast((e) => e.type === "result");
const calls = events.filter((e) => e.type === "assistant").flatMap((e) => e.message.content.filter((b: any) => b.type === "tool_use"));

// Check the seal from what the run reported, not from what we asked for.
const problems: string[] = [];
const toolNames: string[] = init?.tools ?? [];
const unexpected = toolNames.filter((name) => !TOOLS.includes(name) && !Object.keys(servers).some((s) => name.startsWith(`mcp__${s}__`)));
if (!init) problems.push("no init event");
if (init && init.claude_code_version !== config.claudeCode) problems.push(`Claude Code was ${init.claude_code_version}`);
if (init && init.model !== config.model) problems.push(`model was ${init.model}`);
if (unexpected.length) problems.push(`unexpected tools: ${unexpected.join(", ")}`);
if (init?.skills?.length) problems.push(`skills loaded: ${init.skills.join(", ")}`);
const connected = (init?.mcp_servers ?? []).map((s: any) => `${s.name}:${s.status}`).sort();
if (JSON.stringify(connected) !== JSON.stringify(Object.keys(servers).sort().map((s) => `${s}:connected`))) problems.push(`MCP servers: ${connected.join(", ") || "none"}`);
const models = Object.keys(result?.modelUsage ?? {});
if (models.some((m) => m !== config.model)) problems.push(`other models used: ${models.join(", ")}`);

const after = hash(workspace, outsideSrc);
const changedOutsideSrc = [...new Set([...Object.keys(before), ...Object.keys(after)])].filter((f) => before[f] !== after[f]);
cpSync(path.join(workspace, "src"), path.join(out, "final/src"), { recursive: true });
for (const file of changedOutsideSrc) if (existsSync(path.join(workspace, file))) cpSync(path.join(workspace, file), path.join(out, "final/outside-src", file), { recursive: true });

const inputs = calls.map((c: any) => ({ name: c.name, text: JSON.stringify(c.input) }));
const touched = (pattern: RegExp) => inputs.filter((c) => ["Read", "Grep", "Glob"].includes(c.name) && pattern.test(c.text)).length;
const count = (prefix: string) => Object.fromEntries(Object.entries(Object.groupBy(calls.filter((c: any) => c.name.startsWith(prefix)), (c: any) => c.name)).map(([name, list]) => [name, list!.length]));
const failed = !result || result.is_error || timedOut;
const capped = timedOut || /max_budget|max_turns/.test(result?.subtype ?? "");
writeFileSync(path.join(out, "prompt.txt"), `${prompt}\n`);
writeFileSync(path.join(out, "run.json"), `${redact(JSON.stringify({
  id, condition, task,
  status: capped ? "capped" : failed ? "failed" : "completed",
  isolationProblems: problems,
  started: started.toISOString(), exitCode, timedOut,
  config: { ...config, cells: undefined, tasks: undefined, claudeCodeUsed: init?.claude_code_version, node: process.version, workspace, command: ["claude", "-p", ...flags], removedEnv: REMOVE_ENV, setEnv: ["CLAUDE_CONFIG_DIR (new and empty)", "CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD=1"], promptSha256: createHash("sha256").update(prompt).digest("hex"), templateSha256: createHash("sha256").update(JSON.stringify(before)).digest("hex") },
  usage: result && { inputTokens: result.usage.input_tokens, cacheWriteTokens: result.usage.cache_creation_input_tokens, cacheReadTokens: result.usage.cache_read_input_tokens, outputTokens: result.usage.output_tokens, turns: result.num_turns, durationMs: result.duration_ms, apiMs: result.duration_api_ms, listPriceUsd: result.total_cost_usd },
  exposure: {
    firstRequestTokens: ((u) => u && u.input_tokens + u.cache_creation_input_tokens + u.cache_read_input_tokens)(events.find((e) => e.type === "assistant")?.message.usage),
    toolCalls: count(""), cedarMcp: count("mcp__cedar__"),
    opened: { types: touched(/cedar-react[^"]*\.d\.ts/), switchTypes: touched(/Switch\.d\.ts/), bundle: touched(/cedar-react\/dist\/index\.js/), readme: touched(/@jwrighty[^"]*README/), tokensCss: touched(/tokens\.css|cedar-tokens/), manifest: touched(/cedar\.manifest/), llmsTxt: touched(/llms\.txt/), agentRules: touched(/CLAUDE\.md|AGENTS\.md|\.cursorrules/), reactAria: touched(/react-aria/) },
    guidanceSeen: guidanceSeen(task, events),
    deniedCalls: (result?.permission_denials ?? []).map((d: any) => ({ tool: d.tool_name, input: d.tool_input })),
  },
  changedOutsideSrc,
}, null, 2))}\n`);
if (!args.probe) {
  const src = path.join(workspace, "src");
  const scored = score(task, src, template, startsWith);
  writeFileSync(path.join(out, "score.json"), `${JSON.stringify(scored, null, 2)}\n`);
  if (scored.status === "scored") {
    const behaviour = await behave(task, src, template, path.join(out, "screen.png"));
    writeFileSync(path.join(out, "behaviour.json"), `${JSON.stringify(behaviour, null, 2)}\n`);
    if (task in KIND) writeFileSync(path.join(out, "correct.json"), `${JSON.stringify(correct(task, scored, behaviour), null, 2)}\n`);
  }
}
rmSync(runDir, { recursive: true });
if (args.probe) console.log(result?.result);
console.log(`${id}: ${capped ? "capped" : failed ? "FAILED" : "completed"}, ${result?.num_turns} turns, ${Math.round((Date.now() - started.getTime()) / 1000)}s, $${result?.total_cost_usd?.toFixed(2)}${problems.length ? `, ISOLATION: ${problems.join("; ")}` : ""}`);
