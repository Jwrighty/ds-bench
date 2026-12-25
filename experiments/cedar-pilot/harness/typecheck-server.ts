/**
 * Stdio MCP server with one tool: run `tsc --noEmit` on the workspace. The
 * tested agent has no shell, so this is its only feedback. Same in every condition.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { createInterface } from "node:readline";

const [workspace, typescriptDir] = process.argv.slice(2);
const send = (message: object) => process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", ...message })}\n`);

createInterface({ input: process.stdin }).on("line", (line) => {
  const { id, method, params } = JSON.parse(line);
  if (id === undefined) return;
  if (method === "initialize") {
    send({ id, result: { protocolVersion: params.protocolVersion, capabilities: { tools: {} }, serverInfo: { name: "app", version: "1.0.0" } } });
  } else if (method === "tools/list") {
    send({ id, result: { tools: [{ name: "typecheck", description: "Run the app's TypeScript check (tsc --noEmit) and return its output.", inputSchema: { type: "object", properties: {} } }] } });
  } else if (method === "tools/call" && params.name === "typecheck") {
    const run = spawnSync(process.execPath, [path.join(typescriptDir, "lib/tsc.js"), "--noEmit", "--pretty", "false", "-p", workspace], { cwd: workspace, encoding: "utf8" });
    const output = `${run.stdout}${run.stderr}`.trim();
    send({ id, result: { content: [{ type: "text", text: run.status === 0 ? "Typecheck passed." : output.slice(0, 12_000) }] } });
  } else if (method === "ping") {
    send({ id, result: {} });
  } else {
    send({ id, error: { code: -32601, message: `Unknown method ${method}` } });
  }
});
