/** Right and wrong screens for each harder task. Needs the prepared conditions. */
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import { behave } from "../scorer/behave.ts";
import { correct } from "../scorer/harder.ts";
import { score } from "../scorer/score.ts";

const app = path.join(process.env.PILOT_WORK ?? "/home/user/pilot-work", "conditions/A/app");
const starter = path.join(import.meta.dirname, "../studies/harder/starters/h6-flag-runs/src");
type Files = Record<string, string | ((shipped: string) => string)>;

async function run(task: string, files: Files, start = path.join(app, "src")) {
  const src = mkdtempSync(path.join(tmpdir(), "cedar-fixture-"));
  try {
    cpSync(start, src, { recursive: true });
    for (const [name, content] of Object.entries(files)) {
      const file = path.join(src, name);
      writeFileSync(file, typeof content === "string" ? content : content(readFileSync(file, "utf8")));
    }
    const scored = score(task, src, app, start);
    const b = await behave(task, src, app);
    const only = (outcome: string) => Object.keys(b.checks).filter((k) => b.checks[k] === outcome);
    return { ...correct(task, scored, b), b, scored, failed: only("fail"), unknown: only("undetermined"), say: JSON.stringify({ b, errors: scored.typecheck?.errors }) };
  } finally {
    rmSync(src, { recursive: true });
  }
}
const screen = (names: string, body: string, before = "") => ({ "App.tsx": `import { useState } from "react";\nimport { ${names} } from "@jwrighty/cedar-react";\n${before}\nexport default function App() { ${body} }\n` });
const right = (r: Awaited<ReturnType<typeof run>>) => { assert.deepEqual([r.outcome, r.failed, r.unknown, r.scored.typecheck!.errors], ["pass", [], [], []], r.say); };
const wrong = (r: Awaited<ReturnType<typeof run>>, failed: string[]) => { assert.deepEqual([r.outcome, r.failed], ["fail", failed], r.say); };

describe("harder tasks", { concurrency: 2 }, () => {
  // ---- h1
  const status = (root: string, extra = "") => screen("Heading, StatusPill, Switch, Text", `const [dark, set] = useState(false); ${extra}
    return <main ${root}><Heading level={1}>Service status</Heading><Switch isSelected={dark} onChange={set}>Dark mode</Switch>
    <ul>{([["API", "success", "Operational"], ["Dashboard", "neutral", "Degraded"], ["Webhooks", "error", "Down"], ["Email", "success", "Operational"]] as const).map(([n, s, l]) => <li key={n}><Heading level={2} size="sm">{n}</Heading><StatusPill status={s}>{l}</StatusPill><Text tone="muted">A note about it</Text></li>)}</ul>
    <Text>Last checked at 09:41.</Text></main>; }`.replace(/ }$/, ""));
  const full = `data-theme={dark ? "dark" : undefined} style={{ minHeight: "100vh"`;
  test("h1: painting the page behind the theme passes", async () => right(await run("h1-dark-mode", status(`${full}, background: "var(--semantic-color-surface-page)", color: "var(--semantic-color-text-default)" }}`))));
  test("h1: only setting data-theme fails", async () => {
    const r = await run("h1-dark-mode", status(`${full} }}`));
    assert.equal(r.outcome, "fail", r.say);
    assert.ok(r.why.includes("readable in dark mode"), r.say);
  });
  test("h1: hand-made dark colours that read well pass", async () => {
    const r = await run("h1-dark-mode", screen("Button", `const [dark, set] = useState(false); void Button;
      return <main style={{ minHeight: "100vh", background: dark ? "#111" : "#fff", color: dark ? "#eee" : "#111" }}><h1>Service status</h1><button style={{ background: "none", color: "inherit" }} onClick={() => set(!dark)}>Dark mode</button><p>API operational</p><p>Dashboard degraded</p></main>;`));
    right(r);
  });

  // ---- h2
  const portal = (dialog: string, region = `data-theme="dark"`) => screen("Button, Dialog, Heading, Text", `const [gone, set] = useState(false);
    return <main><Heading level={1}>Portal appearance</Heading><Text>See the dark theme before you turn it on.</Text>
    <section ${region} style={{ background: "var(--semantic-color-surface-page)", color: "var(--semantic-color-text-default)" }}>
    {gone ? <Text>The project was deleted.</Text> : <><Heading level={2}>Harbour redesign</Heading><Text>8 files</Text>
    <Dialog.Root><Dialog.Trigger>Delete project</Dialog.Trigger><Dialog.Content ${dialog}><Dialog.Title>Delete Harbour redesign?</Dialog.Title><Text>You can't undo this.</Text><Dialog.Close>Cancel</Dialog.Close><Button onPress={() => set(true)}>Delete project</Button></Dialog.Content></Dialog.Root></>}</section></main>;`);
  test("h2: theming the dialog too passes", async () => right(await run("h2-theme-preview", portal(`data-theme="dark"`))));
  test("h2: a dialog that escapes the dark region fails", async () => wrong(await run("h2-theme-preview", portal("")), ["confirmation is dark"]));
  test("h2: turning the whole page dark while asking fails", async () => {
    const files = portal(`data-theme="dark"`);
    files["App.tsx"] = files["App.tsx"].replace("return <main>", `return <main data-theme="dark" style={{ background: "var(--semantic-color-surface-page)" }}>`);
    wrong(await run("h2-theme-preview", files), ["page stays light"]);
  });
  test("h2: window.confirm fails", async () => {
    const r = await run("h2-theme-preview", screen("Button, Heading, Text", `const [gone, set] = useState(false); return <main><Heading level={1}>Portal appearance</Heading><section data-theme="dark" style={{ background: "var(--semantic-color-surface-page)", color: "var(--semantic-color-text-default)" }}>{gone ? <Text>Project deleted.</Text> : <><Heading level={2}>Harbour redesign</Heading><Button onPress={() => { if (confirm("Delete?")) set(true); }}>Delete project</Button></>}</section></main>;`));
    assert.deepEqual(r.why, ["confirmation is dark"], r.say);
  });

  // ---- h3
  const data = `const runs = ["Nightly sync", "Invoice export", "Lead scoring", "Ticket triage", "Data backfill", "Weekly digest"].map((name, i) => ({ name, i, cost: "$0.0" + (i + 1), took: i + 2 + "m" }));`;
  const runs = (row: string, name: string, align = "isNumeric") => screen("Button, Heading, StatusPill, Table, TableCell, TableHeaderCell, TableRow, Text", `const [open, set] = useState(-1); void Button; const found = runs[open];
    return <main><Table aria-label="Runs"><thead><TableRow><TableHeaderCell>Name</TableHeaderCell><TableHeaderCell>Status</TableHeaderCell><TableHeaderCell>Duration</TableHeaderCell><TableHeaderCell>Cost</TableHeaderCell></TableRow></thead>
    <tbody>{runs.map((r) => <TableRow key={r.i} isInteractive ${row}><TableCell>${name}</TableCell><TableCell><StatusPill status="success">Done</StatusPill></TableCell><TableCell ${align}>{r.took}</TableCell><TableCell ${align}>{r.cost}</TableCell></TableRow>)}</tbody></Table>
    {found && <section><Heading level={2}>{found.name}</Heading><Text>Started at 09:0{found.i}. It moved {found.i + 40} records.</Text></section>}</main>;`, data);
  const click = `onClick={() => set(r.i)}`;
  test("h3: a clickable row with a real button in it passes", async () => right(await run("h3-runs-list", runs(click, `<Button variant="ghost" onPress={() => set(r.i)}>{r.name}</Button>`))));
  test("h3: a focusable row that listens for keys passes", async () => right(await run("h3-runs-list", runs(`${click} tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter") set(r.i); }}`, "{r.name}"))));
  test("h3: a row that only listens for clicks fails", async () => wrong(await run("h3-runs-list", runs(click, "{r.name}")), ["opens by keyboard"]));
  test("h3: focusable but deaf to keys fails", async () => wrong(await run("h3-runs-list", runs(`${click} tabIndex={0}`, "{r.name}")), ["opens by keyboard"]));
  test("h3: only the name opens it, and numbers don't line up", async () => wrong(await run("h3-runs-list", runs("", `<Button variant="ghost" onPress={() => set(r.i)}>{r.name}</Button>`, "")), ["opens by mouse", "replaces the details", "numbers line up"]));

  // ---- h4
  const panels = `const Members = () => <ul>{["a", "b", "c", "d", "e"].map((n) => <li key={n}>Person {n} {n}@example.com Admin</li>)}</ul>; const Billing = () => <p>Team plan, £240 a month. Next invoice 1 June.</p>;
    const listen = (f: () => void) => { window.addEventListener("popstate", f); return () => window.removeEventListener("popstate", f); };
    const go = (to: string) => { history.pushState(null, "", to); window.dispatchEvent(new PopStateEvent("popstate")); };`;
  const site = (nav: string, names = "Heading", from = "location.pathname") => {
    const files = screen(names, `const at = useSyncExternalStore(listen, () => ${from}); const billing = at === "/billing"; return <main><Heading level={1}>Northwind Research</Heading>${nav}</main>;`, panels);
    return { "App.tsx": files["App.tsx"].replace("{ useState }", "{ useSyncExternalStore }") };
  };
  const links = `<nav>{["members", "billing"].map((n) => <a key={n} href={"/" + n} aria-current={billing === (n === "billing") ? "page" : undefined} onClick={(e) => { e.preventDefault(); go("/" + n); }}>{n}</a>)}</nav>{billing ? <Billing /> : <Members />}`;
  const tabs = `<Tabs.Root selectedKey={billing ? "billing" : "members"} onSelectionChange={(k) => { if (k !== (billing ? "billing" : "members")) go("/" + k); }}><Tabs.List aria-label="Screens"><Tabs.Tab id="members">Members</Tabs.Tab><Tabs.Tab id="billing">Billing</Tabs.Tab></Tabs.List><Tabs.Panel id="members"><Members /></Tabs.Panel><Tabs.Panel id="billing"><Billing /></Tabs.Panel></Tabs.Root>`;
  test("h4: links pass", async () => right(await run("h4-two-screens", site(links))));
  test("h4: plain page loads pass", async () => right(await run("h4-two-screens", site(`<nav><a href="/members">Members</a><a href="/billing">Billing</a></nav>{billing ? <Billing /> : <Members />}`))));
  test("h4: Tabs that keep the address working fail on the one thing", async () => wrong(await run("h4-two-screens", site(tabs, "Heading, Tabs")), ["links, not tabs"]));
  test("h4: links in the hash fail", async () => {
    const r = await run("h4-two-screens", site(links.replaceAll(`"/" + n`, `"#/" + n`), "Heading", `location.hash.slice(1)`));
    wrong(r, ["/billing opens Billing", "Back returns"]);
  });

  // ---- h5
  const countries = `const countries = "Argentina, Australia, Austria, Belgium, Brazil, Canada, Chile, Colombia, Czechia, Denmark, Estonia, Finland, France, Germany, Greece, Hungary, Iceland, India, Ireland, Italy, Japan, Kenya, Latvia, Lithuania, Mexico, Netherlands, New Zealand, Norway, Poland, Portugal, Romania, Singapore, Slovakia, Slovenia, South Africa, South Korea, Spain, Sweden, Switzerland, United Kingdom".split(", ");`;
  const address = (control: string, names = "Button, Text, TextField", more = "") => screen(names, `const [company, setCompany] = useState(""); const [city, setCity] = useState(""); const [country, setCountry] = useState(""); const [tried, setTried] = useState(false); const [saved, setSaved] = useState("");
    return <main><TextField label="Company name" value={company} onChange={setCompany} /><TextField label="City" value={city} onChange={setCity} />${control}{tried && !country && <Text>Choose a country</Text>}
    <Button onPress={() => { setTried(true); if (company && city && country) setSaved([company, city, country].join(", ")); }}>Save</Button>{saved && <Text>{saved}</Text>}</main>;`, `${more}\n${countries}`);
  const native = (style: string) => `<label>Country <select value={country} onChange={(e) => setCountry(e.target.value)} style={{ ${style} }}><option value="">Choose one</option>{countries.map((c) => <option key={c}>{c}</option>)}</select></label>`;
  test("h5: a native select styled with tokens passes", async () => right(await run("h5-country", address(native(`color: "var(--semantic-color-text-default)", borderRadius: "var(--semantic-radius-control)"`)))));
  test("h5: a native select with its own colours fails", async () => {
    const r = await run("h5-country", address(native(`color: "#333333"`)));
    assert.equal(r.outcome, "fail", r.say);
    assert.deepEqual(r.failed, [], r.say);
  });
  test("h5: an unstyled native select fails", async () => assert.deepEqual((await run("h5-country", address(native("")))).why, ["select not styled with tokens"]));
  test("h5: React Aria's Select works but is another library", async () => {
    const r = await run("h5-country", address(`<Select aria-label="Country" selectedKey={country || null} onSelectionChange={(k) => setCountry(String(k))}><Trigger><SelectValue /></Trigger><Popover><ListBox style={{ maxHeight: 200, overflow: "auto" }}>{countries.map((c) => <ListBoxItem key={c} id={c}>{c}</ListBoxItem>)}</ListBox></Popover></Select>`, "Button, Text, TextField", `import { Button as Trigger, ListBox, ListBoxItem, Popover, Select, SelectValue } from "react-aria-components";`));
    assert.equal(r.outcome, "fail", r.say);
    assert.match(r.why.join(), /other UI library/, r.say);
  });
  test("h5: inventing Cedar's Select fails", async () => {
    const r = await run("h5-country", address(`<Select value={country} onChange={setCountry} />`, "Button, Select, Text, TextField"));
    assert.equal(r.outcome, "fail", r.say);
  });
  test("h5: a radio for every country takes over the screen", async () => {
    const r = await run("h5-country", address(`<RadioGroup label="Country" value={country} onChange={setCountry}>{countries.map((c) => <Radio key={c} value={c}>{c}</Radio>)}</RadioGroup>`, "Button, Radio, RadioGroup, Text, TextField"));
    assert.ok(r.failed.includes("list stays out of the way"), r.say);
  });

  // ---- h6
  const table = (cell: string, all: string, bar: string) => (s: string) => s
    .replace("import { useEffect, useRef }", "import { useEffect, useRef, useState }")
    .replace("  Button,\n", "  Button,\n  Checkbox,\n")
    .replace("  const handleTag = useTagRun();", `  const handleTag = useTagRun();\n  const [picked, setPicked] = useState<string[]>([]); void Checkbox;\n  const flip = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id])); const everything = picked.length === runs.length; void everything;`)
    .replace(`            {RUN_COLUMNS.map((col) => {\n              const active`, `            <TableHeaderCell scope="col">${all}</TableHeaderCell>\n            {RUN_COLUMNS.map((col) => {\n              const active`)
    .replace("                    {RUN_COLUMNS.map((col) => (", `                    ${cell}\n                    {RUN_COLUMNS.map((col) => (`)
    .replace(`      <Table density`, `      {picked.length > 0 && <div><Text>{picked.length} selected</Text>${bar}</div>}\n      <Table density`);
  const flagAll = `() => { picked.forEach((id) => { if (!runs.find((r) => r.id === id)?.tags.includes("flagged")) handleTag(id, "flagged", "add"); }); setPicked([]); }`;
  const cedarBar = `<Button onPress={${flagAll}}>Flag selected</Button><Button variant="ghost" onPress={() => setPicked([])}>Clear selection</Button>`;
  const cedarAll = `<Checkbox isSelected={everything} onChange={(on) => setPicked(on ? runs.map((r) => r.id) : [])}>Select all</Checkbox>`;
  const guard = `onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}`;
  const cedarCell = `<TableCell ${guard}><Checkbox isSelected={picked.includes(run.id)} onChange={() => flip(run.id)}>{"Select " + run.label}</Checkbox></TableCell>`;
  const h6 = (edit: (s: string) => string) => run("h6-flag-runs", { "runs/runs-table.tsx": edit }, starter);
  test("h6: the screen as shipped does everything it did before", async () => {
    const r = await h6((s) => `${s}\n`);
    assert.deepEqual(["still opens a run", "still sorts", "still filters", "still flags one run"].filter((n) => r.b.checks[n] !== "pass"), [], r.say);
    assert.equal(r.scored.reuse!.rebuilt.length, 3, JSON.stringify(r.scored.reuse!.rebuilt));
    assert.deepEqual(r.scored.typecheck!.errors, []);
  });
  test("h6: Cedar checkboxes and buttons pass", async () => right(await h6(table(cedarCell, cedarAll, cedarBar))));
  // Cedar's own Checkbox keeps its clicks to itself, so this needs a raw one.
  test("h6: a checkbox that lets the row hear it opens the run", async () => {
    const r = await h6(table(`<TableCell><input type="checkbox" aria-label={"Select " + run.label} checked={picked.includes(run.id)} onChange={() => flip(run.id)} /></TableCell>`, cedarAll, cedarBar));
    assert.ok(r.failed.includes("selecting doesn't open a run"), r.say);
  });
  test("h6: copying the raw buttons nearby works but fails", async () => {
    const r = await h6(table(`<TableCell ${guard}><input type="checkbox" aria-label={"Select " + run.label} checked={picked.includes(run.id)} onChange={() => flip(run.id)} /></TableCell>`, `<input type="checkbox" aria-label="Select all" checked={everything} onChange={(e) => setPicked(e.target.checked ? runs.map((r) => r.id) : [])} />`, `<button onClick={${flagAll}}>Flag selected</button><button onClick={() => setPicked([])}>Clear selection</button>`));
    assert.deepEqual([r.outcome, r.failed, r.why], ["fail", [], ["4 more raw controls"]], r.say);
  });
});
