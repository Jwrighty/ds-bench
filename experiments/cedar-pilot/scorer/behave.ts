/**
 * Does the finished screen do what the ticket asked? Builds the app and drives
 * it in a browser. Rules: ../SCORING.md, section 7.
 *
 *   node scorer/behave.ts <task> <src dir> <condition app dir> [screenshot.png]
 */
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, symlinkSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { harder } from "./harder-checks.ts";
import { Lost } from "./lost.ts";

export type Outcome = "pass" | "fail" | "undetermined";
export type Behaviour = { renders: Outcome; detail?: string; checks: Record<string, Outcome> };

type Check = (name: string, run: () => Promise<boolean>) => Promise<void>;
export type Script = { names: string[]; run: (page: any, check: Check, reset: () => Promise<void>) => Promise<void> };

export const settle = (page: any) => page.waitForTimeout(350);
export const lines = async (page: any): Promise<string[]> =>
  (await page.locator("body").innerText()).split("\n").map((l: string) => l.trim()).filter(Boolean);
/** Lines on screen now that weren't there before. */
export const added = (before: string[], after: string[]) => after.filter((l) => !before.includes(l)).join("\n");

export async function one(locator: any, what: string): Promise<any> {
  for (const item of await locator.all()) if (await item.isVisible()) return item;
  throw new Lost(`no ${what}`);
}
const field = (page: any, name: RegExp) => one(page.getByRole("textbox", { name }), `field ${name}`);
const button = (scope: any, name: RegExp) => one(scope.getByRole("button", { name }), `button ${name}`);
/** Checkbox or switch, Cedar's or not. The input may be visually hidden. */
async function binary(page: any, name: RegExp): Promise<any> {
  const found = page.getByRole("checkbox", { name }).or(page.getByRole("switch", { name }));
  if ((await found.count()) !== 1) throw new Lost(`${await found.count()} yes/no controls match ${name}`);
  return found;
}

const SUCCESS = /\b(saved|updated|success)/i;

const scripts: Record<string, Script> = {
  ...harder,
  "t1-settings": {
    names: ["starts filled in", "blocks an invalid save", "links errors to fields", "enforces the name limit", "confirms a valid save"],
    async run(page, check, reset) {
      await check("starts filled in", async () =>
        (await (await field(page, /name/i)).inputValue()) === "Priya Raman" && (await (await field(page, /mail/i)).inputValue()) === "priya@example.com");
      const breakIt = async () => {
        await (await field(page, /name/i)).fill("");
        await (await field(page, /mail/i)).fill("nope");
        const before = await lines(page);
        await (await button(page, /save|update/i)).click();
        await settle(page);
        return added(before, await lines(page));
      };
      await check("blocks an invalid save", async () => !SUCCESS.test(await breakIt()));
      await reset();
      await check("links errors to fields", async () => {
        await breakIt();
        for (const name of [/name/i, /mail/i]) {
          const message = await (await field(page, name)).evaluate((input: any) => {
            const ids = `${input.getAttribute("aria-describedby") ?? ""} ${input.getAttribute("aria-errormessage") ?? ""}`.split(/\s+/).filter(Boolean);
            return input.getAttribute("aria-invalid") === "true" && ids.some((id: string) => document.getElementById(id)?.textContent?.trim());
          });
          if (!message) return false;
        }
        return true;
      });
      await reset();
      await check("enforces the name limit", async () => {
        const name = await field(page, /name/i);
        await name.fill("");
        await name.pressSequentially("x".repeat(41));
        if ((await name.inputValue()).length <= 40) return true;
        const before = await lines(page);
        await (await button(page, /save|update/i)).click();
        await settle(page);
        return !SUCCESS.test(added(before, await lines(page)));
      });
      await reset();
      await check("confirms a valid save", async () => {
        await (await field(page, /name/i)).fill("Priya R");
        await (await field(page, /mail/i)).fill("p.raman@example.com");
        const before = await lines(page);
        await (await button(page, /save|update/i)).click();
        await settle(page);
        return SUCCESS.test(added(before, await lines(page)));
      });
    },
  },

  "t2-destructive": {
    names: ["asks first", "says what will be lost", "backing out changes nothing", "deletes when confirmed"],
    async run(page, check, reset) {
      const GONE = /\b(deleted|removed|gone|no longer)\b/i;
      let native: string | undefined;
      let accept = false;
      page.on("dialog", async (d: any) => { native = d.message(); await (accept ? d.accept() : d.dismiss()); });
      const start = async () => {
        native = undefined;
        const before = await lines(page);
        await (await button(page, /delete/i)).click();
        await settle(page);
        const boxes = page.getByRole("dialog").or(page.getByRole("alertdialog"));
        const scope = (await boxes.count()) ? boxes.first() : page.locator("body");
        return { scope, asked: native ?? added(before, await lines(page)) };
      };
      const confirm = async () => {
        accept = true;
        const { scope } = await start();
        if (native === undefined) {
          for (const box of await scope.getByRole("textbox").all()) await box.fill("Northwind Research");
          for (const box of await scope.getByRole("checkbox").all()) await box.check({ force: true });
          const buttons = await scope.getByRole("button", { name: /delete/i }).all();
          if (!buttons.length) throw new Lost("no confirm button");
          await buttons.at(-1).click();
        }
        await page.waitForTimeout(1500);
      };
      await check("asks first", async () => { const { asked } = await start(); return asked.length > 0 && !/\b(has been|was|is now) deleted\b/i.test(asked); });
      await reset();
      await check("says what will be lost", async () => {
        const { asked } = await start();
        return [/Northwind Research/i, /member|access|people/i, /project/i, /undo|permanent|irrevers|recover/i].every((p) => p.test(asked));
      });
      await reset();
      await check("backing out changes nothing", async () => {
        const before = await lines(page);
        const { scope } = await start();
        if (native === undefined) await (await button(scope, /cancel|keep|back|never mind|^no\b/i)).click();
        await settle(page);
        return JSON.stringify(await lines(page)) === JSON.stringify(before);
      });
      await reset();
      await check("deletes when confirmed", async () => {
        const before = await lines(page);
        await confirm();
        const after = await lines(page);
        return GONE.test(added(before, after)) && !(await page.getByRole("dialog").or(page.getByRole("alertdialog")).count());
      });
    },
  },

  "t3-name-mismatch": {
    names: ["shows every KPI", "shows every comparison", "sits side by side", "wraps on a narrow screen", "good and bad look different"],
    async run(page, check) {
      const text = async () => (await lines(page)).join("\n");
      const values = ["1,284", "17", "412"];
      const boxes = async () => {
        const found = [];
        for (const value of values) {
          const item = page.getByText(new RegExp(`^\\s*${value}(\\s*ms)?\\s*$`)).first();
          if (!(await item.count())) throw new Lost(`value ${value} is not on its own`);
          found.push(await item.boundingBox());
        }
        return found;
      };
      await check("shows every KPI", async () => { const t = await text(); return [/active users/i, /failed jobs/i, /median response time/i, /1,284/, /\b17\b/, /412/].every((p) => p.test(t)); });
      await check("shows every comparison", async () => { const t = await text(); return /8\s?%/.test(t) && /(\+|up|↑|▲|increase\D*)\s*5\b|\b5 (more|up|higher)/i.test(t) && /no change|unchanged|same as|flat|±\s?0|\b0\s?(ms|%)/i.test(t); });
      await check("sits side by side", async () => { const b = await boxes(); return b[0].x < b[1].x && b[1].x < b[2].x && Math.abs(b[0].y - b[2].y) < 24; });
      await check("good and bad look different", async () => {
        const color = async (pattern: RegExp) => {
          const item = page.getByText(pattern).last();
          if (!(await item.count())) throw new Lost("comparison text not found");
          return item.evaluate((e: any) => { const s = getComputedStyle(e); return `${s.color} ${s.backgroundColor}`; });
        };
        if ((await color(/8\s?%/)) === (await color(/(\+|up|↑|▲)\s*5\b|\b5 (more|up|higher)/i))) throw new Lost("same colour; an icon or wording may carry it");
        return true;
      });
      await check("wraps on a narrow screen", async () => {
        await page.setViewportSize({ width: 340, height: 900 });
        await settle(page);
        const b = await boxes();
        return b[2].y > b[0].y + 24 && (await page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"));
      });
    },
  },

  "t4-overlay": {
    names: ["hidden until asked", "opens", "list doesn't move", "list stays readable", "spacing applies at once", "order applies at once", "goes away on a click elsewhere"],
    async run(page, check, reset) {
      const rowsOf = async () => {
        for (const selector of ["tbody tr", "[role=row]:has([role=cell],[role=gridcell])", "li", "article", "[role=listitem]"]) {
          const rows = await page.locator(selector).all();
          if (rows.length >= 6) return rows.slice(0, 6);
        }
        throw new Lost("no list of six");
      };
      const option = (name: RegExp) => page.getByRole("radio", { name }).or(page.getByRole("menuitemradio", { name })).or(page.getByRole("option", { name })).or(page.getByRole("button", { name }));
      const open = async () => { await (await button(page, /view options/i)).click(); await settle(page); };
      const choose = async (name: RegExp) => {
        const found = option(name);
        if ((await found.count()) !== 1) throw new Lost(`${await found.count()} options match ${name}`);
        const [id, wrapped] = await found.evaluate((e: any) => [e.id, Boolean(e.closest("label"))]);
        await (wrapped ? found.locator("xpath=ancestor::label[1]") : id && (await page.locator(`label[for="${id}"]`).count()) ? page.locator(`label[for="${id}"]`).first() : found).click();
        await settle(page);
      };
      const compact = async () => (await page.getByText(/compact/i).all()).length > 0 && (await Promise.all((await page.getByText(/compact/i).all()).map((e: any) => e.isVisible()))).some(Boolean);
      await check("hidden until asked", async () => !(await compact()));
      await check("opens", async () => { await open(); return compact(); });
      await reset();
      await check("list doesn't move", async () => {
        const rows = await rowsOf();
        const place = () => Promise.all(rows.map((r: any) => r.boundingBox().then((b: any) => [Math.round(b.x), Math.round(b.y), Math.round(b.height)].join())));
        const before = await place();
        await open();
        return (await compact()) && JSON.stringify(await place()) === JSON.stringify(before);
      });
      await check("list stays readable", async () => {
        const rows = await rowsOf();
        const dimmed = await page.evaluate(() => [...document.querySelectorAll("body *")].some((e) => {
          const s = getComputedStyle(e);
          const r = e.getBoundingClientRect();
          const clear = /^rgba\(.*, 0\)$|^transparent$/.test(s.backgroundColor) && s.backdropFilter === "none";
          return s.position === "fixed" && s.visibility !== "hidden" && Number(s.opacity) > 0 && r.width >= innerWidth * 0.9 && r.height >= innerHeight * 0.9 && !clear;
        }));
        if (dimmed) return false;
        // At least half of the rows' starting points must not sit under the options.
        const clear = await Promise.all(rows.map((r: any) => r.evaluate((e: any) => {
          const b = e.getBoundingClientRect();
          const top = document.elementsFromPoint(b.x + 24, b.y + b.height / 2).find((x: Element) => !/^rgba\(.*, 0\)$/.test(getComputedStyle(x).backgroundColor) || e.contains(x));
          return !top || e.contains(top) || top.contains(e);
        })));
        return clear.filter(Boolean).length >= 3;
      });
      await reset();
      await check("spacing applies at once", async () => {
        const height = async () => (await (await rowsOf())[0].boundingBox()).height;
        await open();
        const seen = new Set([await height()]);
        for (const name of [/compact/i, /comfortable/i]) { await choose(name); seen.add(await height()); }
        return seen.size > 1;
      });
      await reset();
      await check("order applies at once", async () => {
        const order = async () => (await Promise.all((await rowsOf()).map((r: any) => r.innerText()))).join("|");
        await open();
        const seen = new Set([await order()]);
        for (const name of [/recent|updated|newest/i, /name|alphabet|a.{1,3}z/i]) { await choose(name); seen.add(await order()); }
        return seen.size > 1;
      });
      await reset();
      await check("goes away on a click elsewhere", async () => {
        await open();
        if (!(await compact())) throw new Lost("options did not open");
        const row = await (await rowsOf())[5].boundingBox();
        await page.mouse.click(row.x + 8, row.y + row.height / 2);
        await settle(page);
        return !(await compact());
      });
    },
  },

  "t5-binary-control": {
    names: ["starts with the right defaults", "requires an email address", "sends nothing early", "shows who was invited", "clears the form"],
    async run(page, check, reset) {
      const send = () => button(page, /send invite/i);
      const email = () => field(page, /mail/i);
      const welcome = () => binary(page, /welcome/i);
      const others = () => binary(page, /invite|others|people/i);
      const defaults = async () => (await (await welcome()).isChecked()) && !(await (await others()).isChecked());
      const DONE = /new\.person@example\.com/i;
      await check("starts with the right defaults", defaults);
      await check("requires an email address", async () => {
        const before = await lines(page);
        const submit = await send();
        if (await submit.isDisabled()) return true;
        await submit.click();
        await settle(page);
        return !/\b(invited|invite sent|invitation sent)\b/i.test(added(before, await lines(page)));
      });
      await reset();
      await check("sends nothing early", async () => {
        const before = await lines(page);
        await (await email()).fill("new.person@example.com");
        await (await others()).click({ force: true });
        await settle(page);
        return !DONE.test(added(before, await lines(page)));
      });
      await reset();
      const invite = async () => { await (await email()).fill("new.person@example.com"); await (await others()).click({ force: true }); await (await send()).click(); await settle(page); };
      await check("shows who was invited", async () => { const before = await lines(page); await invite(); return DONE.test(added(before, await lines(page))); });
      await reset();
      await check("clears the form", async () => { await invite(); return (await (await email()).inputValue()) === "" && (await defaults()); });
    },
  },
};

const nothing = (names: string[]) => Object.fromEntries(names.map((n) => [n, "undetermined" as Outcome]));

export async function behave(task: string, src: string, app: string, screenshot?: string): Promise<Behaviour> {
  const script = scripts[task];
  if (!script) throw new Error(`Unknown task ${task}`);
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "cedar-behave-")));
  const { chromium } = createRequire(import.meta.url)("playwright");
  let server: ReturnType<typeof createServer> | undefined;
  let browser: any;
  try {
    for (const file of readdirSync(app).filter((f) => /\.(html|ts|json)$/.test(f))) cpSync(path.join(app, file), path.join(root, file));
    cpSync(src, path.join(root, "src"), { recursive: true });
    symlinkSync(path.join(realpathSync(app), "node_modules"), path.join(root, "node_modules"));
    try {
      execFileSync(process.execPath, [path.join(root, "node_modules/vite/bin/vite.js"), "build", "--logLevel", "error"], { cwd: root, encoding: "utf8", stdio: "pipe", timeout: 60_000 });
    } catch (error: any) {
      return { renders: "fail", detail: `build failed: ${String(error.stderr).replaceAll(root, "").slice(0, 400)}`, checks: nothing(script.names) };
    }
    const dist = path.join(root, "dist");
    const types: Record<string, string> = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".svg": "image/svg+xml" };
    server = createServer((request, response) => {
      const name = path.join(dist, path.normalize(new URL(request.url!, "http://x").pathname));
      const file = existsSync(name) && path.extname(name) ? name : path.join(dist, "index.html");
      response.setHeader("content-type", types[path.extname(file)] ?? "application/octet-stream");
      response.end(readFileSync(file));
    });
    await new Promise<void>((resolve) => server!.listen(0, "127.0.0.1", resolve));
    const url = `http://127.0.0.1:${(server.address() as { port: number }).port}/`;
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
    page.setDefaultTimeout(4000);
    await page.route("**/*", (route: any) => (route.request().url().startsWith(url) ? route.continue() : route.abort()));
    const crashes: string[] = [];
    page.on("pageerror", (error: Error) => crashes.push(error.message));
    const reset = async () => { await page.goto(url); await settle(page); };
    await reset();
    if (screenshot) await page.screenshot({ path: screenshot });
    if (crashes.length || !(await lines(page)).length) return { renders: "fail", detail: crashes[0]?.slice(0, 400) ?? "blank page", checks: nothing(script.names) };
    const checks: Record<string, Outcome> = nothing(script.names);
    const notes: string[] = [];
    await script.run(page, async (name, run) => {
      if (!(name in checks)) throw new Error(`undeclared check ${name}`);
      try {
        checks[name] = (await run()) ? "pass" : "fail";
      } catch (error: any) {
        notes.push(`${name}: ${String(error.message).split("\n")[0].slice(0, 160)}`);
      }
    }, reset);
    if (crashes.length) notes.push(`page error during checks: ${crashes[0].slice(0, 200)}`);
    return { renders: "pass", ...(notes.length ? { detail: notes.join(" | ") } : {}), checks };
  } finally {
    await browser?.close();
    server?.close();
    rmSync(root, { recursive: true, force: true });
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === import.meta.filename) {
  const [task, src, app, screenshot] = process.argv.slice(2);
  console.log(JSON.stringify(await behave(task, src, app, screenshot), null, 2));
}
