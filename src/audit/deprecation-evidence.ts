import { extname } from "node:path";
import type { ExportedSymbol } from "./component-inventory.ts";
import { isRecord, walkJson, type TextFile } from "./file-system.ts";
import { MANIFEST_NAME_FIELDS } from "./manifest-carriers.ts";

const LEGACY_NAME = /^(?:Legacy|Deprecated|Old)[A-Z]|(?:Legacy|Deprecated|Old)$/;

/** How much text around each "deprecated" is searched for the export it describes. */
const MENTION_WINDOW = 300;

export function hasDeprecatedTag(comment: string): boolean {
  return /@deprecated\b/i.test(comment);
}

/** Exports the repository itself calls deprecated: by JSDoc tag, legacy naming, docs, or metadata. */
export function getKnownDeprecatedNames(symbols: ExportedSymbol[], files: TextFile[]): Set<string> {
  const known = new Set<string>();
  const undecided = new Set<string>();

  for (const symbol of symbols) {
    (hasDeprecatedTag(symbol.leadingComment) || LEGACY_NAME.test(symbol.name) ? known : undecided).add(symbol.name);
  }

  for (const name of getNamesDeprecatedInJson(files, undecided)) {
    known.add(name);
  }

  for (const file of files) {
    if ([".md", ".mdx"].includes(extname(file.relativePath))) {
      for (const name of getNamesDeprecatedInMarkdown(file.content, undecided)) {
        known.add(name);
      }
    }
  }

  return known;
}

/**
 * Prose that says the export itself is deprecated. A member of the export (`selected` on `Tab`
 * is deprecated) is excluded: it says nothing about whether the export should be used.
 */
function getNamesDeprecatedInMarkdown(content: string, names: Set<string>): Set<string> {
  const deprecated = new Set<string>();
  if (!/[Dd]eprecated/.test(content)) {
    return deprecated;
  }

  const text = content.replace(/```[\s\S]*?```/g, "");
  const quoted = "(?:`(\\w+)`|~~(\\w+)~~|\\b(\\w+)\\b)";
  const notMember = "(?<!\\b(?:on|of|in|for|from|to|with|[Oo]ld|[Pp]revious)\\s+(?:\\w+\\s+)?[`~]*)";
  const patterns = [
    // "`Tabs` is deprecated", not "Remove Tabs deprecated API".
    new RegExp(`${notMember}${quoted}\\s+(?:(?:is now|has been|is|was)\\s+[Dd]eprecated\\b|[Dd]eprecated\\s*(?:[.;,!)]|\\n|$))`, "g"),
    // "`Tabs` (deprecated since v4)", not "Tabs (the old variant is deprecated)" or "(deprecated props removed)".
    new RegExp(`${notMember}${quoted}\\s*\\([_*]*[Dd]eprecated[_*]*\\s*(?:(?:[,;:.\u2013\u2014-]|since\\b|as of\\b|in fav|in v?\\d)[^)]*)?\\)`, "g"),
    new RegExp(`\\b[Dd]eprecated[ \\t]*[:\\-][ \\t]*${quoted}`, "g"),
  ];

  let coveredTo = 0;
  for (const mention of text.matchAll(/[Dd]eprecated/g)) {
    if (mention.index < coveredTo) {
      continue;
    }

    const window = text.slice(Math.max(0, mention.index - MENTION_WINDOW), mention.index + MENTION_WINDOW * 2);
    coveredTo = mention.index + MENTION_WINDOW;
    for (const pattern of patterns) {
      for (const match of window.matchAll(pattern)) {
        const name = match[1] ?? match[2] ?? match[3];
        // Lowercase exports (`message`) collide with prop names, so prose alone cannot identify them.
        if (name && /^(?:[A-Z]|use[A-Z])/.test(name) && names.has(name)) {
          deprecated.add(name);
        }
      }
    }
  }

  return deprecated;
}

/**
 * Names marked deprecated by every metadata record that carries a status for them. A system that
 * keeps `deprecated/Dialog.docs.json` beside a current `Dialog.docs.json` has replaced the
 * component, not retired its name, so conflicting records resolve to "not deprecated".
 */
function getNamesDeprecatedInJson(files: TextFile[], names: Set<string>): Set<string> {
  const deprecated = new Set<string>();
  const current = new Set<string>();

  for (const file of files) {
    if (extname(file.relativePath) !== ".json" || !/"(?:deprecated|status)"/.test(file.content)) {
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(file.content);
    } catch {
      continue;
    }

    walkJson(parsed, (node) => {
      if (isRecord(node) && (Object.hasOwn(node, "deprecated") || typeof node.status === "string")) {
        const isDeprecated = node.deprecated === true || node.status === "deprecated";
        for (const field of MANIFEST_NAME_FIELDS) {
          const value = node[field];
          if (typeof value === "string" && names.has(value)) {
            (isDeprecated ? deprecated : current).add(value);
          }
        }
      }
      return true;
    });
  }

  return new Set(Array.from(deprecated).filter((name) => !current.has(name)));
}
