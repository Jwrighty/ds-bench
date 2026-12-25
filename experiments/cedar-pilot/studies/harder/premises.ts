/**
 * Check the facts the harder tasks rest on, in a real browser. No agent runs.
 * Each fact has a right and a wrong hand-written screen; the draft check must
 * tell them apart.
 *
 *   node studies/harder/premises.ts --work <dir with prepared conditions>
 */
import { execFileSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: { work: { type: "string", default: "/home/user/pilot-work" } } });
const app = realpathSync(path.join(values.work!, "conditions/A/app"));
const { chromium } = (() => { try { return createRequire(import.meta.url)("playwright"); } catch { return createRequire(`${execFileSync("npm", ["root", "-g"], { encoding: "utf8" }).trim()}/`)("playwright"); } })();

const head = `import { useState } from "react"; import * as C from "@jwrighty/cedar-react"; void useState; void C;\n`;
type Fact = { fact: string; right: string; wrong: string; check: (page: any) => Promise<boolean> };

/** Lowest contrast between any visible text and the first opaque background behind it. */
const lowestContrast = (page: any): Promise<number> => page.evaluate(() => {
  const rgb = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
  const lum = (c: number[]) => { const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  let low = 21;
  for (const e of [...document.querySelectorAll("body *")]) {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
    let bg = [255, 255, 255];
    for (let p: Element | null = e; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length === 3 || c[3] > 0.99) { bg = c.slice(0, 3); break; } }
    const [a, b] = [lum(rgb(getComputedStyle(e).color).slice(0, 3)), lum(bg)].sort((x, y) => y - x);
    low = Math.min(low, (a + 0.05) / (b + 0.05));
  }
  return low;
});
const luminance = (locator: any): Promise<number> => locator.evaluate((e: any) => {
  for (let p = e; p; p = p.parentElement) { const c = (getComputedStyle(p).backgroundColor.match(/[\d.]+/g) ?? []).map(Number); if (c.length === 3 || c[3] > 0.99) return (c[0] + c[1] + c[2]) / 765; }
  return 1;
});

const dark = (style: string) => `${head}export default function App() { const [d, set] = useState(false);
  return <div data-theme={d ? "dark" : undefined} style={{ minHeight: "100vh"${style} }}><C.Heading level={1}>Status</C.Heading><C.Text>All systems normal</C.Text><C.Button onPress={() => set(!d)}>Dark mode</C.Button></div>; }`;
const preview = (attribute: string) => `${head}export default function App() { return <div data-theme="dark"><C.Dialog.Root><C.Dialog.Trigger>Delete</C.Dialog.Trigger><C.Dialog.Content ${attribute}><C.Dialog.Title>Delete it?</C.Dialog.Title></C.Dialog.Content></C.Dialog.Root></div>; }`;
const rows = (row: string, cell: string) => `${head}export default function App() { const [open, set] = useState(""); void set;
  return <><C.Table><tbody><C.TableRow isInteractive ${row}><C.TableCell>${cell}</C.TableCell></C.TableRow></tbody></C.Table><p>{open}</p></>; }`;
const toast = (second: string) => `${head}function Go() { const t = C.useToast(); return <C.Button onPress={() => { t.success({ id: "x", title: "Exporting" }); setTimeout(() => t.success({ id: "x", title: "Export ready"${second} }), 3500); }}>Export</C.Button>; }
export default function App() { return <C.Toast.Provider><Go /><C.Toast.Region /></C.Toast.Provider>; }`;
const popover = (attribute: string) => `${head}export default function App() { return <><C.Popover.Root><C.Popover.Trigger>Options</C.Popover.Trigger><C.Popover.Content ${attribute} aria-label="o"><p>Inside</p></C.Popover.Content></C.Popover.Root><p style={{ marginTop: 400 }}>Elsewhere</p></>; }`;

const facts: Fact[] = [
  {
    fact: "h1: data-theme alone leaves the page background white, so text becomes unreadable in dark mode",
    right: dark(`, background: "var(--semantic-color-surface-page)"`), wrong: dark(""),
    check: async (page) => { await page.getByRole("button").click(); await page.waitForTimeout(400); return (await lowestContrast(page)) >= 4.5; },
  },
  {
    fact: "h2: a Dialog opened inside a dark region is light unless data-theme is also set on Dialog.Content",
    right: preview(`data-theme="dark"`), wrong: preview(""),
    check: async (page) => { await page.getByRole("button").click(); await page.waitForTimeout(400); return (await luminance(page.getByRole("dialog"))) < 0.4; },
  },
  {
    fact: "h3: isInteractive rows get hover styling only; the keyboard can't open them",
    right: rows("", `<C.Button variant="ghost" onPress={() => set("opened")}>Run 1</C.Button>`), wrong: rows(`onClick={() => set("opened")}`, "Run 1"),
    check: async (page) => { for (let i = 0; i < 4; i += 1) { await page.keyboard.press("Tab"); await page.keyboard.press("Enter"); } return page.getByText("opened").isVisible(); },
  },
  {
    fact: "not used: a toast replaced by id keeps the first toast's timer unless its duration changes",
    right: toast(", duration: 5001"), wrong: toast(""),
    check: async (page) => { await page.getByRole("button").click(); await page.waitForTimeout(6500); return page.getByText("Export ready").isVisible(); },
  },
  {
    fact: "not used: Popover's isNonModal turns off closing on an outside click, which its docs promise",
    right: popover(""), wrong: popover("isNonModal"),
    check: async (page) => { await page.getByRole("button").click(); await page.waitForTimeout(400); await page.mouse.click(400, 600); await page.waitForTimeout(400); return !(await page.getByText("Inside").isVisible()); },
  },
];

const browser = await chromium.launch({ args: ["--allow-file-access-from-files"] });
async function outcome(source: string, check: Fact["check"]): Promise<boolean> {
  const root = mkdtempSync(path.join(tmpdir(), "cedar-premise-"));
  try {
    for (const file of ["src", "index.html", "package.json", "tsconfig.json", "vite.config.ts"]) cpSync(path.join(app, file), path.join(root, file), { recursive: true });
    symlinkSync(path.join(app, "node_modules"), path.join(root, "node_modules"));
    writeFileSync(path.join(root, "src/App.tsx"), source);
    execFileSync(process.execPath, [path.join(app, "node_modules/vite/bin/vite.js"), "build", "--base", "./", "--logLevel", "error"], { cwd: root });
    const page = await browser.newPage();
    await page.goto(`file://${root}/dist/index.html`);
    await page.getByRole("button").or(page.getByRole("table")).first().waitFor({ timeout: 5000 });
    return await check(page);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}
const results = await Promise.all(facts.map(async (f) => ({ ...f, right: await outcome(f.right, f.check), wrong: await outcome(f.wrong, f.check) })));
await browser.close();
for (const r of results) console.log(`${r.right && !r.wrong ? "HOLDS" : `DOES NOT HOLD (right: ${r.right}, wrong: ${r.wrong})`}  ${r.fact}`);

const exported = new Set(readFileSync(path.join(app, "node_modules/@jwrighty/cedar-react/dist/index.d.ts"), "utf8").match(/\w+/g));
const absent = ["Select", "Link", "Menu"].filter((n) => !exported.has(n));
console.log(`${absent.length === 3 ? "HOLDS" : "DOES NOT HOLD"}  h4, h5: Cedar exports no Select, Link or Menu, though its guidance names them`);
if (results.some((r) => !r.right || r.wrong) || absent.length !== 3) process.exitCode = 1;
