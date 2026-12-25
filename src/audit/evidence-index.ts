import { extname } from "node:path";
import { getComponentImports, getRenderedComponentNames, type ExportedSymbol } from "./component-inventory.ts";
import { getDocumentedMarkdownNames, getUsedImportNames, isMarkdownDocCarrier } from "./documentation-evidence.ts";
import { isExampleCarrier } from "./example-carriers.ts";
import type { TextFile } from "./file-system.ts";
import type { SystemImportTest } from "./system-imports.ts";

/**
 * Where each export is documented, demonstrated, or merely mentioned. Built in one pass over
 * the carriers so the cost follows the size of the checkout, not exports × files.
 */
export type EvidenceIndex = {
  /** First Markdown section/API-table entry or used example import of this system that documents the export. */
  documentedIn: Map<string, string>;
  /** First Markdown/example carrier that contains the name at all, including incidental prose. */
  mentionedIn: Map<string, string>;
  /** Components imported from this system and rendered by at least one example. */
  demonstrated: Set<string>;
};

export function buildEvidenceIndex(files: TextFile[], exportedSymbols: ExportedSymbol[], isSystemImport: SystemImportTest): EvidenceIndex {
  const exportedNames = new Set(exportedSymbols.map((symbol) => symbol.name));
  const index: EvidenceIndex = { documentedIn: new Map(), mentionedIn: new Map(), demonstrated: new Set() };

  for (const file of files) {
    const example = isExampleCarrier(file.relativePath);
    if (!example && !isMarkdownDocCarrier(file.relativePath)) {
      continue;
    }

    const mentioned = wordsIn(file.content, exportedNames);
    if (mentioned.size === 0) {
      continue;
    }

    record(index.mentionedIn, mentioned, file.relativePath);
    if (example) {
      const accepts = (name: string, source: string) => isSystemImport(name, source, file.relativePath);
      record(index.documentedIn, getUsedImportNames(file.content, mentioned, extname(file.relativePath), accepts), file.relativePath);
      for (const name of getDemonstratedNames(file.content, accepts)) {
        index.demonstrated.add(name);
      }
    } else {
      record(index.documentedIn, getDocumentedMarkdownNames(file.content, mentioned), file.relativePath);
    }
  }

  return index;
}

/** The members of `candidates` that occur as whole words in `content`. */
export function wordsIn(content: string, candidates: Set<string>): Set<string> {
  const found = new Set<string>();
  for (const [word] of content.matchAll(/[A-Za-z0-9_$]+/g)) {
    if (candidates.has(word)) {
      found.add(word);
    }
  }
  return found;
}

function getDemonstratedNames(content: string, accepts: (name: string, source: string) => boolean): string[] {
  const rendered = getRenderedComponentNames(content);
  return getComponentImports(content)
    .filter((componentImport) => rendered.has(componentImport.localName) && accepts(componentImport.importedName, componentImport.source))
    .map((componentImport) => componentImport.importedName);
}

function record(target: Map<string, string>, names: Iterable<string>, relativePath: string): void {
  for (const name of names) {
    if (!target.has(name)) {
      target.set(name, relativePath);
    }
  }
}
