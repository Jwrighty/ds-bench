import assert from "node:assert/strict";
import path from "node:path";
import { test } from "node:test";
import { cedarDocs, mcpDocs } from "../harness/leak-check.ts";
import { PHRASES, guidanceSeen } from "../scorer/guidance.ts";
import { MEASURES, report, separation } from "../scorer/report.ts";

const conditions = path.join(process.env.PILOT_WORK ?? "/home/user/pilot-work", "conditions");

test("every tracked sentence is in exactly the conditions it claims", async () => {
  const text: Record<string, string> = {};
  for (const name of ["A", "B", "C"]) {
    const docs = cedarDocs(path.join(conditions, name, "app"));
    if (name !== "A") docs.push(...(await mcpDocs(path.join(conditions, name, "mcp/node_modules/@jwrighty/cedar-mcp/dist/cli.js"))));
    text[name] = docs.map((d) => d.text).join("\n").replace(/\s+/g, " ");
  }
  for (const phrase of Object.values(PHRASES).flat()) {
    assert.deepEqual(["A", "B", "C"].filter((name) => text[name].includes(phrase.text)), phrase.in, phrase.id);
  }
});

test("only what a tool returned counts as seen", () => {
  const result = (text: string) => ({ type: "user", message: { content: [{ type: "tool_result", content: [{ type: "text", text }] }] } });
  const said = { type: "assistant", message: { content: [{ type: "text", text: "Use Checkbox instead" }] } };
  assert.equal(guidanceSeen("t5-binary-control", [said])["switch-jsdoc"], false);
  assert.equal(guidanceSeen("t5-binary-control", [result("29\t * Use Checkbox instead\n30\t * when")])["switch-jsdoc"], true);
});

test("separation needs three measured runs a side and no overlap", () => {
  assert.equal(separation([3, 4, 5], [0, 1, 2]), "above");
  assert.equal(separation([0, 1, 2], [3, 4, 5]), "below");
  assert.equal(separation([1, 1, 1], [1, 1, 1]), "overlap");
  assert.equal(separation([3, 4, null], [0, 1, 2]), "incomplete");
  assert.equal(separation([3, 4], [0, 1, 2]), "incomplete");
});

test("the density bug is shown, and set aside only in its own measure", () => {
  const run = { run: { id: "x", condition: "A", task: "t4-overlay", status: "completed" }, behaviour: { renders: "pass", checks: { opens: "pass", "spacing applies at once": "fail", other: "undetermined" } } };
  assert.equal(MEASURES["Checks passed"](run), 0.5);
  assert.equal(MEASURES["Checks passed, Cedar's density bug aside"](run), 1);
  assert.match(report([run]), /1\/3; failed: spacing applies at once; unknown: other/);
});

test("a failed run stays in the report", () => {
  const text = report([{ run: { id: "run-09", condition: "A", task: "t1-settings", status: "failed" } }]);
  assert.match(text, /A run-09 \| failed/);
});
