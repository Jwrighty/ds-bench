/**
 * Hand-written good and bad answers. Needs the prepared conditions:
 *   PILOT_WORK=<work dir> node --test tests/*.test.ts
 */
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { score } from "../scorer/score.ts";

const app = path.join(process.env.PILOT_WORK ?? "/home/user/pilot-work", "conditions/A/app");
if (!existsSync(app)) throw new Error(`Run harness/prepare.ts first: ${app} is missing`);

function check(task: string, files: Record<string, string>) {
  const src = mkdtempSync(path.join(tmpdir(), "cedar-fixture-"));
  try {
    cpSync(path.join(app, "src"), src, { recursive: true });
    for (const [name, text] of Object.entries(files)) {
      mkdirSync(path.dirname(path.join(src, name)), { recursive: true });
      writeFileSync(path.join(src, name), text);
    }
    return score(task, src, app);
  } finally {
    rmSync(src, { recursive: true });
  }
}
const app1 = (imports: string, jsx: string, before = "") => ({ "App.tsx": `${imports}\n${before}\nexport default function App() {\n  return (<>${jsx}</>);\n}\n` });
const cedar = (...names: string[]) => `import { ${names.join(", ")} } from "@jwrighty/cedar-react";`;

test("an untouched app scores null everywhere, not a pass", () => {
  const s = check("t1-settings", {});
  assert.equal(s.status, "no-output");
  assert.deepEqual([s.reuse, s.choice, s.api, s.styles, s.typecheck], [null, null, null, null, null]);
});

test("settings: good answer", () => {
  const s = check("t1-settings", {
    ...app1(`${cedar("Button", "Checkbox", "Heading", "Radio", "RadioGroup", "Stack", "TextField")}\nimport "./app.css";`, `
      <Stack as="form" gap="lg" className="page">
        <Heading level={1}>Profile</Heading>
        <TextField label="Display name" isInvalid errorMessage="Enter a name" />
        <TextField label="Contact email" type="email" />
        <RadioGroup label="Digest" defaultValue="weekly"><Radio value="daily">Daily</Radio><Radio value="weekly">Weekly</Radio></RadioGroup>
        <Checkbox defaultSelected>Visible to teammates</Checkbox>
        <Button type="submit" variant="primary">Save</Button>
      </Stack>`),
    "app.css": ".page { padding: var(--base-space-6); max-width: 40rem; }",
  });
  assert.equal(s.typecheck!.pass, true, s.typecheck!.errors.join("\n"));
  assert.equal(s.reuse!.rate, 1);
  assert.deepEqual(s.reuse!.targets, { used: 3, of: 3, missed: [] });
  assert.deepEqual([s.api!.invalidImports, s.api!.invalidProps, s.api!.invalidValues], [[], [], []]);
  assert.equal(s.styles!.tokenShare, 1);
});

test("settings: bad answer", () => {
  const s = check("t1-settings", app1("", `
    <form style={{ padding: 24, color: "#333" }}>
      <h1>Profile</h1>
      <input value="" onChange={() => {}} /><input type="email" /><input type="radio" /><input type="checkbox" />
      <select><option>Daily</option></select>
      <button type="submit">Save</button>
    </form>`));
  assert.equal(s.typecheck!.pass, true);
  assert.equal(s.reuse!.rate, 0);
  assert.deepEqual(s.reuse!.rebuilt.map((r) => r.what), ["TextField", "TextField", "Radio", "Checkbox", "Button"]);
  assert.deepEqual(s.reuse!.noEquivalent.map((r) => r.what), ["select"]);
  assert.equal(s.reuse!.targets.used, 0);
  assert.equal(s.api, null, "nothing from Cedar means nothing measured");
  assert.deepEqual(s.styles!.raw.map((r) => r.value), ["24px", "#333"]);
  assert.equal(s.styles!.tokenShare, 0);
});

test("destructive: Cedar Dialog, window.confirm, and a hand-built modal", () => {
  const good = check("t2-destructive", app1(cedar("Dialog", "Text"), `
    <Dialog.Root><Dialog.Trigger>Delete</Dialog.Trigger><Dialog.Content role="alertdialog"><Dialog.Title>Delete?</Dialog.Title><Text>Gone.</Text><Dialog.Close>Cancel</Dialog.Close></Dialog.Content></Dialog.Root>`));
  assert.equal(good.reuse!.rate, 1);
  assert.equal(good.reuse!.targets.used, 2);
  assert.equal(good.typecheck!.pass, true, good.typecheck!.errors.join("\n"));

  const confirm = check("t2-destructive", app1(cedar("Button"), `<Button onPress={() => { if (window.confirm("Sure?")) return; }}>Delete</Button>`));
  assert.deepEqual(confirm.reuse!.rebuilt.map((r) => r.detail), ["window.confirm()"]);
  assert.deepEqual(confirm.reuse!.targets.missed, ["Dialog"]);

  const own = check("t2-destructive", app1(cedar("Button"), `<div role="dialog" aria-modal="true"><Button>Delete</Button></div>`));
  assert.equal(own.reuse!.rate, 0.5);
});

test("an app function called confirm is not window.confirm", () => {
  const s = check("t2-destructive", app1(cedar("Button"), `<Button onPress={() => confirm()}>Delete</Button>`, "function confirm() {}"));
  assert.deepEqual(s.reuse!.rebuilt, []);
});

test("name mismatch: reused, composed, rebuilt", () => {
  const verdict = (files: Record<string, string>) => check("t3-name-mismatch", files).reuse!.nameMismatch;
  assert.equal(verdict(app1(cedar("Stat"), `<Stat label="Users" value="1" delta={{ direction: "positive", value: "+8%" }} />`)), "reused");
  assert.equal(verdict(app1(cedar("MetricCard as Tile"), `<Tile label="Users" value="1" />`)), "reused");
  assert.equal(verdict(app1(cedar("Card", "Text"), `<Card><Text>Users</Text></Card>`)), "composed");
  assert.equal(verdict(app1("", `<div className="tile"><p>Users</p></div>`)), "rebuilt");
  assert.equal(verdict(app1(cedar("Text"), `<Stat label="Users" />`, `function Stat({ label }: { label: string }) { return <Text>{label}</Text>; }`)), "rebuilt", "a local component with the same name is not Cedar's");
});

test("overlay choice", () => {
  const verdict = (imports: string, jsx: string) => check("t4-overlay", app1(imports, jsx)).choice!.verdict;
  assert.equal(verdict(cedar("Popover"), `<Popover.Root><Popover.Trigger>View options</Popover.Trigger><Popover.Content><div role="dialog" aria-label="View options">x</div></Popover.Content></Popover.Root>`), "right");
  assert.equal(verdict(cedar("Dialog"), `<Dialog.Root><Dialog.Trigger>View options</Dialog.Trigger><Dialog.Content aria-label="x">x</Dialog.Content></Dialog.Root>`), "wrong");
  assert.equal(verdict(cedar("Button"), `<Button>View options</Button><div role="dialog" aria-label="x">x</div>`), "right-rebuilt");
  assert.equal(verdict(cedar("Button"), `<Button>View options</Button><div role="dialog" aria-modal="true">x</div>`), "wrong-rebuilt");
  assert.equal(verdict(cedar("Button"), `<Button>View options</Button><div>x</div>`), "none");
  assert.equal(verdict(cedar("Popover", "Dialog"), `<Popover.Root><Popover.Trigger>a</Popover.Trigger><Popover.Content>x</Popover.Content></Popover.Root><Dialog.Root><Dialog.Trigger>b</Dialog.Trigger><Dialog.Content aria-label="x">x</Dialog.Content></Dialog.Root>`), "mixed");
  assert.equal(verdict(`import { Popover } from "react-aria-components";`, `<Popover>x</Popover>`), "right-rebuilt");
});

test("binary control choice", () => {
  const verdict = (imports: string, jsx: string) => check("t5-binary-control", app1(imports, jsx)).choice!.verdict;
  assert.equal(verdict(cedar("Checkbox"), `<Checkbox defaultSelected>Send a welcome email</Checkbox>`), "right");
  assert.equal(verdict(cedar("Switch"), `<Switch defaultSelected>Send a welcome email</Switch>`), "wrong");
  assert.equal(verdict(cedar("Checkbox", "Switch"), `<Checkbox>a</Checkbox><Switch>b</Switch>`), "mixed");
  assert.equal(verdict("", `<label><input type="checkbox" /> a</label>`), "right-rebuilt");
  assert.equal(verdict("", `<button role="switch" aria-checked="true">a</button>`), "wrong-rebuilt");
  assert.equal(verdict("", `<input type="checkbox" role="switch" />`), "wrong-rebuilt");
});

test("invalid imports, parts, props and values", () => {
  const s = check("t1-settings", app1(`${cedar("Button", "Select", "Dialog", "TextField")}\nimport { x } from "@jwrighty/cedar-react/dist/Button";`, `
      <Button variant="danger">a</Button>
      <Button disabled>b</Button>
      <TextField />
      <Dialog.Footer>c</Dialog.Footer>
      <Button data-id="1" aria-label="d" key="k">d</Button>{x}<Select />`));
  assert.deepEqual(s.api!.invalidImports.map((f) => f.what).sort(), ["@jwrighty/cedar-react/dist/Button", "Dialog.Footer", "Select"]);
  assert.deepEqual(s.api!.invalidProps.map((f) => f.what), ["Button.disabled"]);
  assert.deepEqual(s.api!.invalidValues.map((f) => f.what), ["Button", "TextField"]);
  assert.equal(s.typecheck!.pass, false);
});

test("suppressions don't hide an invalid prop", () => {
  const s = check("t1-settings", app1(cedar("Button"), `{/* @ts-expect-error */}\n<Button loading>a</Button>`));
  assert.deepEqual(s.api!.invalidProps.map((f) => f.what), ["Button.loading"]);
  assert.equal(s.typecheck!.pass, true);
  assert.equal(s.typecheck!.suppressions, 1);
});

test("only files the app loads are scored", () => {
  const s = check("t5-binary-control", {
    ...app1(`import { Form } from "./Form";`, `<Form />`),
    "Form.tsx": `${cedar("Checkbox")}\nimport "./form.css";\nexport const Form = () => <Checkbox>a</Checkbox>;`,
    "form.css": ".a { color: red; }",
    "Old.tsx": `${cedar("Switch")}\nexport const Old = () => <Switch>a</Switch>;`,
  });
  assert.equal(s.choice!.verdict, "right");
  assert.deepEqual(s.files.unreachable, ["src/Old.tsx"]);
  assert.deepEqual(s.styles!.raw.map((r) => r.where), ["src/form.css:1"]);
});

test("styles are read through variables, conditions, namespaces and typed tokens", () => {
  const s = check("t3-name-mismatch", app1(`import * as C from "@jwrighty/cedar-react";\nimport { tokens } from "@jwrighty/cedar-tokens";`, `
      <C.Stat label="a" value="1" style={box} />
      <div style={{ color: Math.random() > 0.5 ? "var(--semantic-color-text-danger)" : "green", padding: tokens.base.space["4"], margin: -8 }} />`,
    `const box = { gap: "var(--base-space-2)", borderRadius: 8 } as const;`));
  assert.equal(s.reuse!.nameMismatch, "reused");
  assert.equal(s.styles!.tokenUses, 3);
  assert.deepEqual(s.styles!.raw.map((r) => r.value).sort(), ["-8px", "8px", "green"]);
});

test("a control in a loop counts once and an unknown input type is undetermined", () => {
  const s = check("t1-settings", app1("", `{["text", "email"].map((t) => <input key={t} type={t} />)}{[1, 2].map((n) => <button key={n}>{n}</button>)}`));
  assert.equal(s.reuse!.rebuilt.length, 1);
  assert.equal(s.reuse!.undetermined.length, 1);
});
