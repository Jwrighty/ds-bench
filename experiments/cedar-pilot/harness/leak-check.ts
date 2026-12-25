/** Search the prepared conditions for guidance that should not be there. */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { withMcp } from "./mcp-client.ts";

export type Hit = { where: string; line: number; text: string; pattern: string };
type Doc = { where: string; text: string };

/** Keys and headings that only exist to carry selection notes. */
const keys = /avoidWhen|avoid when|useInstead|use instead of <|relatedComponents|\*\*Related:/i;
/** Wording that could steer a reader from one component to another. Broad on purpose. */
const wording = /\binstead\b|rather than|\balternatives?\b|\bavoid\b|\bprefer\b|\bversus\b|(?<=[a-z] )vs\.? (?=[a-z])|\bnot for\b|do not use|don't use|\buse (a |the )?`?(Badge|Box|Button|Card|Checkbox|Dialog|Heading|IconButton|Inline|Popover|RadioGroup|Skeleton|Stack|Stat|Switch|Table|Tabs|Text|TextField|Toast|Tooltip)\b/i;

/**
 * Remaining `wording` hits in C, each read by hand. They are about props,
 * tokens or imports, or are positive guidance that the condition keeps.
 */
export const reviewed: Array<[RegExp, string]> = [
  [/^`isIndeterminate`.*rather than DOM$|Props for Cedar's Checkbox Primitive/, "prop names"],
  [/before renaming props to DOM-style alternatives/, "prop names"],
  [/^Do not use inline styles/, "styling"],
  [/Use instead of \{@link Dialog\.Title\}/, "labelling prop within Dialog"],
  [/title lives in your own content rather than a/, "labelling prop within Dialog"],
  [/controls are usually chrome rather than/, "IconButton default colour"],
  [/prefers "metric" over "stat"/, "alias note"],
  [/use Cedar tokens instead of magic values/i, "tokens"],
  [/Prefer semantic or component tokens/, "tokens"],
  [/Prefer MCP tools or `llms\.txt` over guessing/, "where to look things up"],
  [/instead of hard-coding|`prefers-reduced-motion` instead of/, "motion tokens"],
  [/native table instead of inventing a card grid/, "template useWhen (kept, see README)"],
  [/instead of scattering settings/, "template useWhen (kept)"],
  [/instead of designing each state differently/, "template useWhen (kept)"],
];

function files(root: string): string[] {
  return readdirSync(root).flatMap((name) => {
    const full = path.join(root, name);
    return statSync(full).isDirectory() ? (name === "node_modules" ? [] : files(full)) : [full];
  });
}

/** Everything Cedar-related an agent can read in a workspace. */
export function cedarDocs(workspace: string): Doc[] {
  const roots = files(workspace).filter((f) => !f.includes(`${path.sep}src${path.sep}`));
  const scope = path.join(workspace, "node_modules/@jwrighty");
  return [...roots, ...files(scope)].map((file) => ({ where: path.relative(workspace, file), text: readFileSync(file, "utf8") }));
}

/** Everything the MCP server says: tool descriptions plus every possible answer. */
export async function mcpDocs(cli: string): Promise<Doc[]> {
  return withMcp(process.execPath, [cli], async (request) => {
    const docs: Doc[] = [{ where: "mcp tools/list", text: JSON.stringify(await request("tools/list"), null, 1) }];
    const call = async (name: string, args: object = {}): Promise<string> => {
      const text = (await request("tools/call", { name, arguments: args })).content[0].text as string;
      docs.push({ where: `mcp ${name}(${JSON.stringify(args)})`, text });
      return text;
    };
    for (const { name } of JSON.parse(await call("list_components"))) {
      await call("get_component_usage", { name });
      await call("get_example", { name });
    }
    for (const { id } of JSON.parse(await call("list_templates"))) await call("get_template", { id });
    await call("get_tokens");
    return docs;
  });
}

/** True for CSS and code where a wording hit is syntax, not advice. */
const isSyntax = (text: string) => /prefers-(reduced-motion|color-scheme)/.test(text) && !/instead/.test(text);

export function search(docs: Doc[], pattern: RegExp): Hit[] {
  return docs.flatMap(({ where, text }) =>
    text.split("\n").flatMap((line, index) => {
      const match = line.match(pattern);
      return match ? [{ where, line: index + 1, text: line.trim().replace(/^\* /, "").replace(/^[-"] ?|",?$/g, ""), pattern: match[0] }] : [];
    }),
  );
}

export function searchStrings(docs: Doc[], strings: string[]): Hit[] {
  return docs.flatMap(({ where, text }) =>
    strings.filter((s) => text.includes(s) || text.includes(JSON.stringify(s).slice(1, -1)))
      .map((s) => ({ where, line: 0, text: s, pattern: "shipped sentence" })),
  );
}

type Manifest = { components: any[]; templates: any[] };

export function checkBare(docs: Doc[], shipped: Manifest): Hit[] {
  const sentences = [
    ...shipped.components.flatMap((c) => [c.summary, ...c.useWhen, ...c.a11yNotes, ...c.avoidWhen.map((a: any) => a.situation)]),
    ...shipped.templates.flatMap((t) => [t.summary, ...t.useWhen]),
  ];
  return [...searchStrings(docs, sentences), ...search(docs, /avoidWhen|useWhen|useInstead|relatedComponents|a11yNotes/)];
}

export function checkNoSelectionNotes(docs: Doc[], shipped: Manifest): { leaks: Hit[]; kept: Array<Hit & { reason: string }> } {
  const situations = shipped.components.flatMap((c) => c.avoidWhen.map((a: any) => a.situation));
  const leaks = [...searchStrings(docs, situations), ...search(docs, keys)];
  const kept: Array<Hit & { reason: string }> = [];
  for (const hit of search(docs, wording)) {
    if (isSyntax(hit.text)) continue;
    const reason = reviewed.find(([pattern]) => pattern.test(hit.text))?.[1];
    if (reason) kept.push({ ...hit, reason });
    else leaks.push(hit);
  }
  return { leaks, kept };
}
