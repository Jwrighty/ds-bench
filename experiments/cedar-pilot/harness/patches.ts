/**
 * Source edits that turn a temporary copy of cedar-ui into each condition.
 * Every edit asserts how often it matched, so an upstream change fails loudly.
 */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

function edit(file: string, edits: Array<[string | RegExp, string]>): void {
  let text = readFileSync(file, "utf8");
  for (const [from, to] of edits) {
    const count = typeof from === "string"
      ? text.split(from).length - 1
      : [...text.matchAll(new RegExp(from.source, `${from.flags.replace("g", "")}g`))].length;
    if (count !== 1) throw new Error(`${file}: expected 1 match, found ${count}: ${String(from).slice(0, 90)}`);
    text = typeof from === "string" ? text.split(from).join(to) : text.replace(from, () => to);
  }
  writeFileSync(file, text);
}

/** Remove whole properties from the metadata object in a `*.meta.ts` file. */
export function removeProperties(source: string, names: string[]): string {
  const file = ts.createSourceFile("meta.ts", source, ts.ScriptTarget.Latest, true);
  const cuts: Array<[number, number]> = [];
  const visit = (node: ts.Node): void => {
    if (ts.isPropertyAssignment(node) && names.includes(node.name.getText(file))) {
      const comma = source.slice(node.end).match(/^\s*,/)?.[0].length ?? 0;
      cuts.push([node.getFullStart(), node.end + comma]);
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  for (const [start, end] of cuts.reverse()) source = source.slice(0, start) + source.slice(end);
  return source;
}

const reactSrc = (root: string) => path.join(root, "packages/react/src");

/**
 * Condition A: the manifest is not the only copy of the guidance. The bundle
 * also exports every `*Meta` object and the composition templates, so those
 * exports go too. Component code, types and their JSDoc are left as shipped.
 */
export function patchBare(root: string): void {
  const index = path.join(reactSrc(root), "index.ts");
  const file = ts.createSourceFile("index.ts", readFileSync(index, "utf8"), ts.ScriptTarget.Latest, true);
  const guidance = /\.meta"$|^"\.\/meta"$|^"\.\/composition-templates"$/;
  const kept = file.statements.filter(
    (s) => !(ts.isExportDeclaration(s) && s.moduleSpecifier && guidance.test(s.moduleSpecifier.getText(file))),
  );
  if (file.statements.length - kept.length !== 23) {
    throw new Error(`index.ts: expected 23 guidance exports, removed ${file.statements.length - kept.length}`);
  }
  writeFileSync(index, `${kept.map((s) => s.getText(file)).join("\n")}\n`);
  const manifestPath = path.join(root, "packages/react/package.json");
  const pkg = JSON.parse(readFileSync(manifestPath, "utf8"));
  delete pkg.exports["./cedar.manifest.json"];
  delete pkg.exports["./cedar.manifest.schema.json"];
  pkg.files = ["dist"];
  delete pkg.scripts.prepack;
  writeFileSync(manifestPath, `${JSON.stringify(pkg, null, 2)}\n`);
}

/** Declaration files that only describe the guidance; removed from A after the build. */
export const guidanceDeclarations =
  /(\.meta|^meta|^canonical-examples|^composition-templates|^template-docs|^usage-docs)\.d\.ts$/;

/** Condition C: remove selection notes at the source, then let Cedar regenerate everything. */
export function patchNoSelectionNotes(root: string): void {
  const src = reactSrc(root);
  let changed = 0;
  for (const name of readdirSync(src).filter((f) => f.endsWith(".meta.ts"))) {
    const file = path.join(src, name);
    const before = readFileSync(file, "utf8");
    const after = removeProperties(before, ["avoidWhen", "relatedComponents"]);
    if (after !== before) changed += 1;
    writeFileSync(file, after);
  }
  if (changed !== 21) throw new Error(`expected 21 patched meta files, got ${changed}`);

  edit(path.join(src, "meta.ts"), [
    [/  \/\*\*\n   \* Situations to reach for something else[\s\S]*?avoidWhen: [^\n]*\n/, ""],
    [/  \/\*\* Sibling components worth knowing about\. \*\/\n  relatedComponents: string\[\];\n/, ""],
  ]);
  edit(path.join(src, "usage-docs.ts"), [
    [/    `### Avoid when[\s\S]*?\.join\("\\n"\)}`,\n/, ""],
    [/  if \(meta\.relatedComponents\.length > 0\) \{[\s\S]*?\n  \}\n\n/, ""],
  ]);

  // The same advice, written outside the two metadata fields.
  edit(path.join(src, "Switch.tsx"), [
    [
      " * Use Switch for settings that take effect immediately. Use Checkbox instead\n * when the checked state represents form selection or agreement. Selected,\n",
      " * Selected,\n",
    ],
  ]);
  edit(path.join(src, "Tooltip.meta.ts"), [
    ["must remain non-interactive; use Popover when users need to act inside the overlay.", "must remain non-interactive."],
  ]);
  edit(path.join(src, "Toast.meta.ts"), [
    ["Keep copy concise; use persistent content when users need to inspect details after dismissal.", "Keep copy concise."],
  ]);
  edit(path.join(src, "Text.meta.ts"), [
    [/    "Do not use Text to fake headings visually[^\n]*\n/, ""],
  ]);

  edit(path.join(root, "scripts/agent-surface.mjs"), [
    ["so summaries, usage guidance, alternatives, and accessibility notes", "so summaries, usage guidance, and accessibility notes"],
    [/      const avoidWhen = meta\.avoidWhen\n[\s\S]*?\.join\(" "\);\n/, ""],
    ["        `- **Avoid when:** ${avoidWhen}`,\n", ""],
    [/        meta\.relatedComponents\.length > 0\n[\s\S]*?"- \*\*Related:\*\* None",\n/, ""],
    ["          avoidWhen: component.meta.avoidWhen,\n", ""],
    ["          relatedComponents: component.meta.relatedComponents,\n", ""],
    ['          "avoidWhen",\n', ""],
    ['          "relatedComponents",\n', ""],
    [/          avoidWhen: \{\n            type: "array",[\s\S]*?\n          \},\n(?=          a11yNotes)/, ""],
    ['          relatedComponents: { type: "array", items: { type: "string" } },\n', ""],
    ["Read each component's `useWhen`, `avoidWhen`, accessibility notes,", "Read each component's `useWhen`, accessibility notes,"],
  ]);
  edit(path.join(root, "packages/mcp/src/types.ts"), [
    ["  avoidWhen: { situation: string; useInstead: string }[];\n", ""],
    ["  relatedComponents: string[];\n", ""],
  ]);
  edit(path.join(root, "packages/mcp/src/server.ts"), [
    ["including usage rules, alternatives, accessibility notes, related components, props, and variants", "including usage rules, accessibility notes, props, and variants"],
  ]);
  edit(path.join(root, "packages/mcp/README.md"), [
    ["`useWhen`, `avoidWhen`, `a11yNotes`, `relatedComponents`,", "`useWhen`, `a11yNotes`,"],
    [/## Demo Transcript[\s\S]*$/, ""],
  ]);
}
