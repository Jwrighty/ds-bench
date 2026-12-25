import assert from "node:assert/strict";
import { test } from "node:test";
import { parseCss, tallyStyles } from "../scorer/css.ts";

const tokens = new Set(["--semantic-space-gap-sm", "--semantic-color-text-default", "--base-radius-md", "--semantic-border-width"]);
const tally = (css: string) => tallyStyles(parseCss(css, "a.css"), tokens);
const groups = (css: string) => tally(css).raw.map((r) => `${r.group}:${r.value}`);

test("token uses are not raw values", () => {
  const t = tally(".a { gap: var(--semantic-space-gap-sm); color: var(--semantic-color-text-default); border-radius: var(--base-radius-md) }");
  assert.equal(t.tokenUses.length, 3);
  assert.deepEqual(t.raw, []);
});

test("raw values are found in every group", () => {
  assert.deepEqual(groups(".a { color: #333; background: rgb(1 2 3 / 50%); border: 1px solid red; }"), ["color:#333", "color:rgb(1 2 3 / 50%)", "color:red", "border:1px"]);
  assert.deepEqual(groups(".a { padding: 8px 1rem; margin: 0 auto; gap: .5rem }"), ["space:8px", "space:1rem", "space:.5rem"]);
  assert.deepEqual(groups(".a { border-radius: 4px; font-size: 14px; font-weight: 600; line-height: 1.5; font-family: Inter, sans-serif }"), ["radius:4px", "type:14px", "type:600", "type:1.5", "type:Inter, sans-serif"]);
  assert.deepEqual(groups(".a { transition: opacity 200ms cubic-bezier(0.2, 0, 0, 1) }"), ["motion:200ms", "motion:cubic-bezier(0.2, 0, 0, 1)"]);
});

test("neutral values are not raw", () => {
  assert.deepEqual(groups(".a { margin: 0; padding: 0px; color: inherit; background: transparent; border: none; font-family: inherit; width: 100%; line-height: normal; fill: currentColor }"), []);
});

test("sizes and media queries are listed but not scored", () => {
  const t = tally("@media (max-width: 600px) { .a { max-width: 40rem; grid-template-columns: repeat(3, minmax(12rem, 1fr)) } }");
  assert.deepEqual(t.raw, []);
  assert.equal(t.dimensions, 2);
});

test("a raw fallback counts, and an undefined variable is unknown", () => {
  const t = tally(".a { color: var(--semantic-color-text-default, #111); background: var(--cedar-color-bg) }");
  assert.equal(t.tokenUses.length, 1);
  assert.deepEqual(t.raw.map((r) => r.value), ["#111"]);
  assert.deepEqual(t.unknownTokens.map((r) => r.value), ["--cedar-color-bg"]);
});

test("an app's own variable is judged by what it holds", () => {
  const t = tally(".a { --tile-gap: 12px; --tile-ink: var(--semantic-color-text-default); gap: var(--tile-gap); color: var(--tile-ink) }");
  assert.deepEqual(t.raw.map((r) => r.value), ["12px"]);
  assert.equal(t.tokenUses.length, 1);
  assert.deepEqual(t.unknownTokens, []);
});

test("comments, selectors and names are not values", () => {
  assert.deepEqual(groups("/* color: red; */ a:hover { text-decoration: underline } .red-1px { display: grid } .b { animation-name: gold }"), []);
  assert.equal(parseCss("a {\n  color: red;\n}", "a.css")[0].where, "a.css:2");
});
