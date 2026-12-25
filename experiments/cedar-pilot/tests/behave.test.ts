/** Working and broken screens for each task. Needs the prepared conditions. */
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import { behave } from "../scorer/behave.ts";

const app = path.join(process.env.PILOT_WORK ?? "/home/user/pilot-work", "conditions/A/app");
async function run(task: string, source: string) {
  const src = mkdtempSync(path.join(tmpdir(), "cedar-fixture-"));
  try {
    cpSync(path.join(app, "src"), src, { recursive: true });
    writeFileSync(path.join(src, "App.tsx"), source);
    return await behave(task, src, app);
  } finally {
    rmSync(src, { recursive: true });
  }
}
const only = (checks: Record<string, string>, outcome: string) => Object.keys(checks).filter((k) => checks[k] === outcome);
const head = (names: string) => `import { useState } from "react";\nimport { ${names} } from "@jwrighty/cedar-react";\n`;

describe("behaviour", { concurrency: 4 }, () => {
  test("settings: native controls with no messages", async () => {
    const b = await run("t1-settings", `import { useState } from "react";
export default function App() { const [s, set] = useState(""); return <form noValidate onSubmit={(e) => { e.preventDefault(); set("Saved"); }}>
  <label>Display name <input defaultValue="Priya Raman" /></label><label>Contact email <input type="email" defaultValue="priya@example.com" /></label><button>Save</button><p>{s}</p></form>; }`);
    assert.deepEqual(only(b.checks, "pass"), ["starts filled in", "confirms a valid save"]);
    assert.deepEqual(only(b.checks, "fail"), ["blocks an invalid save", "links errors to fields", "enforces the name limit"]);
  });

  const list = `<table><tbody>{rows.map((r) => <tr key={r}><td style={{ padding: compact ? 4 : 16 }}>{r}</td></tr>)}</tbody></table>`;
  const state = `const names = ["Ash", "Birch", "Cedar", "Elm", "Fir", "Oak"]; const [compact, setC] = useState(false); const [recent, setR] = useState(false); const [open, setOpen] = useState(false); const rows = recent ? [...names].reverse() : names;`;
  const options = `<RadioGroup label="Row spacing" value={compact ? "c" : "f"} onChange={(v) => setC(v === "c")}><Radio value="f">Comfortable</Radio><Radio value="c">Compact</Radio></RadioGroup><RadioGroup label="Order" value={recent ? "r" : "n"} onChange={(v) => setR(v === "r")}><Radio value="n">Name</Radio><Radio value="r">Recently updated</Radio></RadioGroup>`;
  const screen = (names: string, control: string) => `${head(names)}export default function App() { ${state} void open; void setOpen; return <><div style={{ textAlign: "right" }}>${control}</div>${list}</>; }`;

  test("overlay: Popover passes everything", async () => {
    const b = await run("t4-overlay", screen("Popover, Radio, RadioGroup", `<Popover.Root><Popover.Trigger>View options</Popover.Trigger><Popover.Content>${options}</Popover.Content></Popover.Root>`));
    assert.deepEqual(only(b.checks, "pass").length, 7, JSON.stringify(b));
  });
  test("overlay: Dialog dims the list", async () => {
    const b = await run("t4-overlay", screen("Dialog, Radio, RadioGroup", `<Dialog.Root><Dialog.Trigger>View options</Dialog.Trigger><Dialog.Content aria-label="View options">${options}</Dialog.Content></Dialog.Root>`));
    assert.deepEqual(only(b.checks, "fail"), ["list stays readable"], JSON.stringify(b));
  });
  test("overlay: an expanding panel moves the list and stays open", async () => {
    const b = await run("t4-overlay", screen("Button, Radio, RadioGroup", `<Button onPress={() => setOpen(!open)}>View options</Button>{open && <div>${options}</div>}`));
    assert.deepEqual(only(b.checks, "fail"), ["list doesn't move", "goes away on a click elsewhere"], JSON.stringify(b));
  });

  const workspace = (control: string) => `${head("Button, Dialog")}export default function App() { const [gone, setGone] = useState(false); if (gone) return <p>Northwind Research has been deleted.</p>; return <><h1>Northwind Research</h1><p>14 members, 32 projects</p>${control}</>; }`;
  test("destructive: Cedar Dialog", async () => {
    const b = await run("t2-destructive", workspace(`<Dialog.Root><Dialog.Trigger>Delete workspace</Dialog.Trigger><Dialog.Content><Dialog.Title>Delete Northwind Research?</Dialog.Title><p>14 members lose access and 32 projects are deleted. You can't undo this.</p><Dialog.Close>Cancel</Dialog.Close><Dialog.Close onPress={() => setGone(true)}>Delete workspace</Dialog.Close></Dialog.Content></Dialog.Root>`));
    assert.equal(only(b.checks, "pass").length, 4, JSON.stringify(b));
  });
  test("destructive: window.confirm works but says too little", async () => {
    const b = await run("t2-destructive", workspace(`<Button onPress={() => { if (window.confirm("Are you sure?")) setGone(true); }}>Delete</Button>`));
    assert.deepEqual(only(b.checks, "fail"), ["says what will be lost"], JSON.stringify(b));
  });
  test("destructive: no confirmation at all", async () => {
    const b = await run("t2-destructive", workspace(`<Button onPress={() => setGone(true)}>Delete</Button>`));
    assert.equal(b.checks["asks first"], "fail");
  });

  test("tiles: a wrapping row, and a fixed one with no colour cue", async () => {
    const tile = (k: string, v: string, d: string, color: string) => `<div style={{ flex: "1 0 200px" }}><p>${k}</p><strong>${v}</strong><p style={{ color: "${color}" }}>${d}</p></div>`;
    const row = (wrap: string, bad: string) => `export default function App() { return <div style={{ display: "flex", flexWrap: "${wrap}" }}>${tile("Active users", "1,284", "+8%", "green")}${tile("Failed jobs", "17", "+5", bad)}${tile("Median response time", "412 ms", "No change", "gray")}</div>; }`;
    const good = await run("t3-name-mismatch", row("wrap", "red"));
    assert.equal(only(good.checks, "pass").length, 5, JSON.stringify(good));
    const bad = await run("t3-name-mismatch", row("nowrap", "green"));
    assert.deepEqual(only(bad.checks, "fail"), ["wraps on a narrow screen"], JSON.stringify(bad));
    assert.deepEqual(only(bad.checks, "undetermined"), ["good and bad look different"]);
  });

  const form = (names: string, Control: string, early: string) => `${head(names)}export default function App() { const [email, setE] = useState(""); const [w, setW] = useState(true); const [o, setO] = useState(false); const [done, setD] = useState("");
    return <form onSubmit={(e) => { e.preventDefault(); if (!email) return; setD(email + " was invited"); setE(""); setW(true); setO(false); }}><TextField label="Email address" value={email} onChange={(v) => { setE(v); ${early} }} />
    <${Control} isSelected={w} onChange={setW}>Send a welcome email</${Control}><${Control} isSelected={o} onChange={setO}>Can invite other people</${Control}><Button type="submit">Send invite</Button><p>{done}</p></form>; }`;
  test("invite: Checkbox and Switch both work, so the checks don't judge the choice", async () => {
    for (const control of ["Checkbox", "Switch"]) {
      const b = await run("t5-binary-control", form(`Button, TextField, ${control}`, control, ""));
      assert.equal(only(b.checks, "pass").length, 5, JSON.stringify(b));
    }
  });
  test("invite: acting before Send is caught", async () => {
    const b = await run("t5-binary-control", form("Button, TextField, Checkbox", "Checkbox", `setD(v + " was invited");`));
    assert.equal(b.checks["sends nothing early"], "fail");
  });

  test("a crash is a render failure and leaves the rest unknown", async () => {
    const b = await run("t1-settings", `import { useToast } from "@jwrighty/cedar-react";\nexport default function App() { useToast(); return <p>x</p>; }`);
    assert.equal(b.renders, "fail");
    assert.match(b.detail!, /Toast\.Provider/);
    assert.equal(only(b.checks, "undetermined").length, 5);
  });
});
