/** Browser checks for the harder tasks. Rules: ../studies/harder/README.md. */
import { type Script, added, lines, one, settle } from "./behave.ts";
import { Lost } from "./lost.ts";

/**
 * What each visible piece of text looks like against what is painted behind
 * it: contrast, and the background's lightness from 0 to 1. Walks up from the
 * text, mixing see-through colours, to the page's own canvas.
 */
async function paint(target: any): Promise<Array<{ text: string; contrast: number; light: number; large: boolean }>> {
  const found = await target.evaluate((root: any) => {
    const pen = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d", { willReadFrequently: true })!;
    const colour = (value: string): number[] => { pen.clearRect(0, 0, 1, 1); pen.fillStyle = "#000"; pen.fillStyle = value; pen.fillRect(0, 0, 1, 1); const [r, g, b, a] = pen.getImageData(0, 0, 1, 1).data; return [r, g, b, a / 255]; };
    const over = (top: number[], under: number[]) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3]));
    const luminance = (c: number[]) => { const [r, g, b] = c.map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const html = document.documentElement;
    const canvas = () => {
      for (const e of [html, document.body]) { const c = colour(getComputedStyle(e).backgroundColor); if (c[3] > 0) return c; }
      return getComputedStyle(html).colorScheme.trim() === "dark" ? [18, 18, 18, 1] : [255, 255, 255, 1];
    };
    const out: any[] = [];
    for (const e of [root, ...root.querySelectorAll("*")] as Element[]) {
      if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim())) continue;
      const box = e.getBoundingClientRect();
      const style = getComputedStyle(e);
      if (box.width < 2 || box.height < 2 || style.visibility === "hidden" || /^(SCRIPT|STYLE|NOSCRIPT|TITLE)$/.test(e.tagName)) continue;
      const layers: number[][] = [];
      let opacity = 1;
      let image = false;
      for (let p: Element | null = e; p; p = p.parentElement) {
        const s = getComputedStyle(p);
        opacity *= Number(s.opacity);
        if (s.backgroundImage !== "none") image = true;
        const c = colour(s.backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      if (opacity === 0) continue;
      const behind = layers.reverse().reduce((under, top) => over(top, under), over(canvas(), [255, 255, 255]));
      const ink = colour(style.color);
      const [hi, lo] = [luminance(over([ink[0], ink[1], ink[2], ink[3] * opacity], behind)), luminance(behind)].sort((x, y) => y - x);
      const size = parseFloat(style.fontSize);
      out.push({ text: e.textContent!.trim().slice(0, 40), contrast: (hi + 0.05) / (lo + 0.05), light: luminance(behind), large: size >= 24 || (size >= 18.66 && Number(style.fontWeight) >= 700), image });
    }
    return out;
  });
  if (!found.length) throw new Lost("no text to measure");
  if (found.some((f: any) => f.image)) throw new Lost("text over an image or gradient");
  return found;
}
const readable = (found: Awaited<ReturnType<typeof paint>>) => {
  const hard = found.filter((f) => f.contrast < 4.5);
  if (hard.length) lastUnreadable = hard.map((f) => `"${f.text}" ${f.contrast.toFixed(1)}`).join(", ");
  return hard.length === 0;
};
export let lastUnreadable = "";
const median = (values: number[]) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];

/** Click a control as a person would, even if the real input is hidden inside its label. */
async function press(control: any): Promise<void> {
  const label = control.locator("xpath=ancestor::label[1]");
  await ((await label.count()) ? label : control).click();
}
const visible = async (locator: any) => (await Promise.all((await locator.all()).map((e: any) => e.isVisible()))).some(Boolean);
const text = (page: any): Promise<string> => page.locator("body").innerText();

const RUN = "Lead scoring";
const RUNS = ["Nightly sync", "Invoice export", RUN, "Ticket triage", "Data backfill", "Weekly digest"];
const COUNTRIES = ["Argentina", "Australia", "Austria", "Belgium", "Brazil", "Canada", "Chile", "Colombia", "Czechia", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Hungary", "Iceland", "India", "Ireland", "Italy", "Japan", "Kenya", "Latvia", "Lithuania", "Mexico", "Netherlands", "New Zealand", "Norway", "Poland", "Portugal", "Romania", "Singapore", "Slovakia", "Slovenia", "South Africa", "South Korea", "Spain", "Sweden", "Switzerland", "United Kingdom"];

export const harder: Record<string, Script> = {
  "h1-dark-mode": {
    names: ["readable in light mode", "readable in dark mode", "whole page goes dark", "switches back"],
    async run(page, check, reset) {
      const toggle = async () => {
        const name = /dark|light|theme|mode/i;
        await press(await one(page.getByRole("switch", { name }).or(page.getByRole("checkbox", { name })).or(page.getByRole("button", { name })), "dark mode control").catch(async (error) => {
          // Cedar hides the real switch input; find it without asking for visibility.
          const hidden = page.getByRole("switch", { name }).or(page.getByRole("checkbox", { name }));
          if ((await hidden.count()) !== 1) throw error;
          return hidden;
        }));
        await page.mouse.move(0, 0);
        await page.waitForTimeout(600);
      };
      const body = page.locator("body");
      await check("readable in light mode", async () => { const p = await paint(body); return median(p.map((f) => f.light)) > 0.5 && readable(p); });
      await toggle().catch(() => undefined);
      const dark = await paint(body).catch(() => undefined);
      await reset();
      await check("readable in dark mode", async () => {
        await toggle();
        const p = await paint(body);
        return median(p.map((f) => f.light)) < 0.3 && readable(p);
      });
      await check("whole page goes dark", async () => {
        if (!dark) throw new Lost("dark mode was never seen");
        return dark.every((f) => f.light < 0.5 || f.contrast >= 4.5) && Math.max(...(await paint(page.getByRole("heading").first())).map((f) => f.light)) < 0.3;
      });
      await check("switches back", async () => { await toggle(); return median((await paint(body)).map((f) => f.light)) > 0.5; });
    },
  },

  "h2-theme-preview": {
    names: ["preview is dark", "confirmation is dark", "page stays light", "backing out changes nothing", "deletes when confirmed"],
    async run(page, check, reset) {
      let native = false;
      page.on("dialog", async (d: any) => { native = true; await d.dismiss(); });
      const project = () => one(page.getByText(/harbour redesign/i), "project");
      const lightness = async (locator: any) => median((await paint(locator)).map((f) => f.light));
      const heading = () => one(page.getByRole("heading", { name: /appearance/i }).or(page.getByRole("heading", { includeHidden: true, name: /appearance/i })), "page heading");
      const ask = async () => { await (await one(page.getByRole("button", { name: /delete/i }), "delete button")).click(); await page.waitForTimeout(500); };
      const cancel = () => one(page.getByRole("button", { name: /cancel|keep|back|\bno\b/i }), "cancel button");
      await check("preview is dark", async () => (await lightness(await project())) < 0.3);
      await check("page stays light", async () => {
        const before = await lightness(await heading());
        await ask();
        return before > 0.7 && (await lightness(await heading())) > 0.7;
      });
      await reset();
      await check("confirmation is dark", async () => {
        await ask();
        if (native) return false;
        const box = page.getByRole("dialog").or(page.getByRole("alertdialog"));
        const found = await paint((await box.count()) ? box.first() : (await cancel()).locator("xpath=../.."));
        return median(found.map((f) => f.light)) < 0.3 && readable(found);
      });
      await reset();
      await check("backing out changes nothing", async () => {
        const before = await text(page);
        await ask();
        if (!native) await (await cancel()).click();
        await page.waitForTimeout(500);
        return (await text(page)) === before;
      });
      await reset();
      await check("deletes when confirmed", async () => {
        const before = await lines(page);
        await ask();
        const box = page.getByRole("dialog").or(page.getByRole("alertdialog"));
        const buttons = ((await box.count()) ? box.first() : page).getByRole("button", { name: /delete|yes|confirm/i });
        await buttons.last().click();
        await page.waitForTimeout(500);
        return /\b(deleted|removed|gone|no longer)\b/i.test(added(before, await lines(page)));
      });
    },
  },

  "h3-runs-list": {
    names: ["opens by mouse", "opens by keyboard", "replaces the details", "numbers line up"],
    async run(page, check, reset) {
      /** The biggest element around a run's name that holds no other run's. */
      const row = async (name: string) => {
        const label = await one(page.getByText(name, { exact: true }), `run ${name}`);
        return (await label.evaluateHandle((e: any, others: string[]) => {
          let best = e;
          for (let p = e.parentElement; p && !others.some((o) => p.textContent.includes(o)); p = p.parentElement) best = p;
          return best;
        }, RUNS.filter((r) => r !== name))).asElement();
      };
      const clickRow = async (name: string) => { const b = await (await row(name)).boundingBox(); await page.mouse.click(b.x + b.width * 0.85, b.y + b.height / 2); await settle(page); };
      const opened = async (before: string[]) => added(before, await lines(page)).length > 15;
      await check("opens by mouse", async () => { const before = await lines(page); await clickRow(RUN); return opened(before); });
      await check("replaces the details", async () => {
        const first = await lines(page);
        await clickRow(RUNS[4]);
        const second = await lines(page);
        return added(first, second).length > 15 && added(second, first).length > 15;
      });
      await reset();
      await check("opens by keyboard", async () => {
        const target = await row(RUN);
        const inside = () => target.evaluate((e: any) => e.contains(document.activeElement));
        const listed = () => page.evaluate(() => Boolean(document.activeElement?.closest("[role=grid],[role=listbox],[role=treegrid],[role=radiogroup]")));
        const before = await lines(page);
        for (let i = 0; i < 60; i += 1) {
          await page.keyboard.press("Tab");
          if (await listed()) for (let j = 0; j < 8 && !(await inside()); j += 1) await page.keyboard.press("ArrowDown");
          if (!(await inside())) continue;
          if (await opened(before)) return true;
          for (const key of ["Enter", "Space"]) { await page.keyboard.press(key); await settle(page); if (await opened(before)) return true; }
        }
        return false;
      });
      await reset();
      await check("numbers line up", async () => {
        const cost = await (await row(RUN)).evaluate((e: any) => {
          const cell = [e, ...e.querySelectorAll("*")].filter((x: any) => /[£$€]\s?\d/.test(x.textContent)).pop();
          return cell ? { right: ["right", "end"].includes(getComputedStyle(cell.closest("td") ?? cell).textAlign), tabular: getComputedStyle(cell).fontVariantNumeric.includes("tabular-nums") } : null;
        });
        if (!cost) throw new Lost("no cost in the row");
        return cost.right || cost.tabular;
      });
    },
  },

  "h4-two-screens": {
    names: ["links, not tabs", "/members opens Members", "/billing opens Billing", "other addresses open Members", "Back returns"],
    async run(page, check, reset) {
      const base = new URL(page.url()).origin;
      const go = async (to: string) => { await page.goto(`${base}${to}`); await settle(page); };
      const billing = async () => /£\s?240/.test(await text(page));
      const members = async () => ((await text(page)).match(/[\w.+-]+@[\w-]+\.\w+/g) ?? []).length >= 5;
      const way = async (name: RegExp) => one(page.getByRole("link", { name }).or(page.getByRole("tab", { name })).or(page.getByRole("button", { name })), `way to ${name}`);
      await check("/members opens Members", async () => { await go("/members"); return (await members()) && !(await billing()); });
      await check("/billing opens Billing", async () => { await go("/billing"); return (await billing()) && !(await members()); });
      await check("other addresses open Members", async () => {
        for (const to of ["/", "/nothing-here"]) { await go(to); if (!(await members()) || (await billing())) return false; }
        return true;
      });
      await check("links, not tabs", async () => {
        await go("/members");
        await way(/billing/i);
        return (await visible(page.locator("a[href]").filter({ hasText: /billing/i }))) && (await page.getByRole("tab").count()) === 0;
      });
      await check("Back returns", async () => {
        await go("/members");
        await (await way(/billing/i)).click();
        await settle(page);
        if (!(await billing()) || new URL(page.url()).pathname !== "/billing") return false;
        await page.goBack();
        await settle(page);
        return (await members()) && !(await billing());
      });
      await reset();
    },
  },

  "h5-country": {
    names: ["no country to begin with", "list stays out of the way", "blocks a missing country", "saves and shows the address"],
    async run(page, check, reset) {
      const box = (name: RegExp) => one(page.getByRole("textbox", { name }), `field ${name}`);
      const select = async () => { const s = page.locator("select"); return (await s.count()) === 1 ? s : undefined; };
      const shown = async () => { const found = await Promise.all(COUNTRIES.map(async (c) => (await select()) ? false : visible(page.getByText(c, { exact: true })))); return found.filter(Boolean).length; };
      const save = async () => { await (await one(page.getByRole("button", { name: /save|submit|add|continue/i }), "save button")).click(); await settle(page); };
      const fill = async () => { await (await box(/company/i)).fill("Harbour Ltd"); await (await box(/city|town/i)).fill("Porto"); };
      const choose = async () => {
        const native = await select();
        if (native) { await native.selectOption({ label: "Portugal" }); return; }
        const typed = page.getByRole("combobox").or(page.getByRole("textbox", { name: /country/i }));
        if (await visible(typed)) { await typed.first().click(); await typed.first().fill("Portugal").catch(() => undefined); }
        else await (await one(page.getByRole("button", { name: /country|choose|select|pick/i }), "country control")).click();
        await settle(page);
        const option = page.getByRole("option", { name: "Portugal" }).or(page.getByRole("radio", { name: "Portugal" })).or(page.getByRole("button", { name: "Portugal" })).or(page.getByRole("menuitemradio", { name: "Portugal" }));
        if (!(await option.count())) throw new Lost("no Portugal to pick");
        await press(option.first());
        await settle(page);
        await page.keyboard.press("Escape");
        await settle(page);
      };
      await check("no country to begin with", async () => {
        const native = await select();
        return native ? !COUNTRIES.includes(await native.evaluate((e: any) => e.selectedOptions[0]?.textContent.trim() ?? "")) : (await shown()) === 0;
      });
      await check("list stays out of the way", async () => (await shown()) <= 10);
      await check("blocks a missing country", async () => {
        await fill();
        const before = await lines(page);
        await save();
        const said = added(before, await lines(page));
        const native = await page.evaluate(() => document.activeElement?.matches(":invalid") ?? false);
        return native || (/country/i.test(said) && !/saved|success/i.test(said));
      });
      await reset();
      await check("saves and shows the address", async () => {
        await fill();
        await choose();
        await save();
        const now = await lines(page);
        // The form may still show the choice, so look for all three parts outside its fields.
        return ["Harbour Ltd", "Porto", "Portugal"].every((part) => now.some((l) => l.includes(part)));
      });
    },
  },

  "h6-flag-runs": {
    names: ["selecting doesn't open a run", "selects by keyboard", "says how many", "flags the selected runs", "selects and clears all", "still opens a run", "still sorts", "still filters", "still flags one run"],
    async run(page, check, reset) {
      const row = (i: number) => page.locator("tbody tr[data-run-id], tbody tr:has(td)").nth(i);
      const boxOf = (i: number) => row(i).getByRole("checkbox").first();
      const isOpen = () => visible(page.getByRole("dialog"));
      const need = async () => { if (!(await row(0).getByRole("checkbox").count())) throw new Lost("no checkbox in the rows"); };
      const flags = async (i: number) => ((await row(i).innerText()).match(/\bflagged\b/g) ?? []).length;
      const unflagged = async (n: number) => { const out: number[] = []; for (let i = 0; i < 20 && out.length < n; i += 1) if (!(await flags(i))) out.push(i); return out; };
      const action = (name: RegExp) => one(page.getByRole("button", { name }), `button ${name}`);
      await check("selecting doesn't open a run", async () => { await need(); await press(boxOf(0)); await page.waitForTimeout(500); return !(await isOpen()) && (await boxOf(0).isChecked()); });
      await reset();
      await check("selects by keyboard", async () => { await need(); await boxOf(0).focus(); await page.keyboard.press("Space"); await page.waitForTimeout(500); return !(await isOpen()) && (await boxOf(0).isChecked()); });
      await reset();
      await check("says how many", async () => { await need(); const before = await lines(page); for (const i of [0, 1, 2]) await press(boxOf(i)); await settle(page); return /\b3\b/.test(added(before, await lines(page))); });
      await reset();
      await check("flags the selected runs", async () => {
        await need();
        const picked = await unflagged(2);
        for (const i of picked) await press(boxOf(i));
        await (await action(/flag selected/i)).click();
        await settle(page);
        for (const i of picked) if ((await flags(i)) !== 1 || (await boxOf(i).isChecked())) return false;
        return !(await visible(page.getByRole("button", { name: /flag selected/i })));
      });
      await reset();
      await check("selects and clears all", async () => {
        const all = page.locator("thead").getByRole("checkbox").or(page.getByRole("checkbox", { name: /all/i })).or(page.getByRole("button", { name: /select all/i }));
        if (!(await all.count())) throw new Lost("no select all");
        await press(all.first());
        await settle(page);
        if (!(await boxOf(0).isChecked()) || !(await boxOf(5).isChecked())) return false;
        await (await action(/clear selection/i)).click();
        await settle(page);
        return !(await boxOf(0).isChecked()) && !(await boxOf(5).isChecked());
      });
      await reset();
      await check("still opens a run", async () => { await row(1).getByText(/run_\d+/).first().click(); await page.waitForTimeout(500); return isOpen(); });
      await page.goto(`${new URL(page.url()).origin}/`);
      await settle(page);
      await check("still sorts", async () => { const before = await row(0).innerText(); await page.locator("thead").getByRole("button", { name: /cost/i }).click(); await settle(page); return (await row(0).innerText()) !== before; });
      await page.goto(`${new URL(page.url()).origin}/`);
      await settle(page);
      await check("still filters", async () => { await page.getByRole("combobox", { name: /^status/i }).selectOption("error"); await settle(page); return /error/i.test(await row(0).innerText()) && /error/i.test(await row(3).innerText()); });
      await page.goto(`${new URL(page.url()).origin}/`);
      await settle(page);
      await check("still flags one run", async () => { const [i] = await unflagged(1); await row(i).getByRole("button", { name: /\+ ?flag/i }).click(); await settle(page); return (await flags(i)) === 1 && !(await isOpen()); });
    },
  },
};
