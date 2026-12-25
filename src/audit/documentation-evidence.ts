import { extname } from "node:path";
import ts from "typescript";
import type { SystemImport } from "./system-imports.ts";

const DOCUMENTED_EXPORT_COLUMN_NAMES = new Set(["api", "component", "export", "name"]);
const DOCUMENTATION_COLUMN_NAMES = new Set(["description", "purpose", "summary", "usage", "when to use"]);

// One mechanical rule for "this export is documented": a directly detectable
// carrier documents or demonstrates it, rather than a bare occurrence of its
// name in prose. An audit log, task brief, changelog, or ADR that merely names
// an export is an incidental mention and earns no documentation credit.

/** A `.md`/`.mdx` file carries dedicated Markdown documentation (sections, API tables). */
export function isMarkdownDocCarrier(relativePath: string): boolean {
  const extension = extname(relativePath);
  return extension === ".md" || extension === ".mdx";
}

/**
 * The members of `names` with a dedicated Markdown section (a heading naming the export) or an API-table
 * entry (a data row of a real table whose own cell is the export name). Both are
 * structural documentation of the export; a bare name inside a paragraph — or an
 * incidental pipe-containing prose line — is not. A table row only counts once a
 * separator row (`| --- |`) has established that we are inside a table body.
 */
export function getDocumentedMarkdownNames(content: string, names: Set<string>): Set<string> {
  const documented = new Set<string>();
  let pendingTableHeaders: string[] | null = null;
  let tableHeaders: string[] | null = null;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();

    if (line.length === 0) {
      pendingTableHeaders = null;
      tableHeaders = null;
      continue;
    }

    const heading = /^#{1,6}\s+(?<text>.+)$/.exec(line);
    const headingName = heading?.groups?.text ? normalizeMarkdownHeading(heading.groups.text) : null;
    if (headingName !== null && names.has(headingName)) {
      documented.add(headingName);
    }

    if (isTableSeparatorRow(line)) {
      tableHeaders = pendingTableHeaders;
      pendingTableHeaders = null;
      continue;
    }

    const cells = markdownTableCells(line);
    if (!cells) {
      pendingTableHeaders = null;
      tableHeaders = null;
      continue;
    }

    if (!tableHeaders) {
      pendingTableHeaders = cells;
      continue;
    }

    const entryName = documentationTableEntryName(tableHeaders, cells);
    if (entryName !== null && names.has(entryName)) {
      documented.add(entryName);
    }
  }

  return documented;
}

// A GitHub table separator row: pipes/colons/dashes/spaces only, at least one
// pipe and one run of dashes — distinguishing it from a plain `---` horizontal rule.
function isTableSeparatorRow(line: string): boolean {
  return /^[\s|:-]+$/.test(line) && line.includes("|") && /-{3,}/.test(line);
}

function markdownTableCells(line: string): string[] | null {
  if (!line.includes("|")) {
    return null;
  }

  const cells = line.split("|");
  if (cells[0]?.trim() === "") {
    cells.shift();
  }
  if (cells.at(-1)?.trim() === "") {
    cells.pop();
  }

  return cells.map(normalizeMarkdownText);
}

function normalizeMarkdownText(value: string): string {
  return value.replace(/[`*_]/g, "").trim();
}

function normalizeMarkdownHeading(value: string): string {
  const normalized = normalizeMarkdownText(value.replace(/\s+#+$/, ""));
  return /^<[A-Za-z_$][\w$]*>$/.test(normalized) ? normalized.slice(1, -1) : normalized;
}

function documentationTableEntryName(headers: string[], cells: string[]): string | null {
  const normalizedHeaders = headers.map((header) => header.toLowerCase());
  const exportColumn = normalizedHeaders.findIndex((header) => DOCUMENTED_EXPORT_COLUMN_NAMES.has(header));
  const documentationColumns = normalizedHeaders
    .map((header, index) => (DOCUMENTATION_COLUMN_NAMES.has(header) ? index : -1))
    .filter((index) => index >= 0);

  return exportColumn >= 0 && documentationColumns.some((index) => (cells[index] ?? "").length > 0)
    ? (cells[exportColumn] ?? null)
    : null;
}

/** The exports in `names` that `content` imports in a way `accepts` allows and whose local binding it then references. */
export function getUsedImportNames(
  content: string,
  names: Set<string>,
  extension: string,
  accepts: (systemImport: SystemImport) => boolean,
): Set<string> {
  const used = new Set<string>();
  const importedByLocalName = new Map<string, string>();

  for (const match of content.matchAll(/\bimport\s+(?<clause>[^;]+?)\s+from\s+["'](?<source>[^"']+)["']/g)) {
    const source = match.groups?.source ?? "";
    // Drop a leading `type` so an `import type { … }` reads as an import, not a default named `type`.
    const clause = (match.groups?.clause ?? "").trim().replace(/^type\s+/, "");

    const named = /\{(?<specifiers>[^}]*)\}/.exec(clause);
    for (const specifier of (named?.groups?.specifiers ?? "").split(",")) {
      const parts = specifier.trim().replace(/^type\s+/, "").split(/\s+as\s+/);
      const imported = parts[0]?.trim();
      const localName = (parts[1] ?? parts[0])?.trim();
      if (imported && localName && names.has(imported) && accepts({ importedName: imported, isDefault: false, source })) {
        importedByLocalName.set(localName, imported);
      }
    }

    const defaultName = clause.startsWith("{") ? undefined : /^(?<local>[A-Za-z_$][\w$]*)/.exec(clause)?.groups?.local;
    if (defaultName && names.has(defaultName) && accepts({ importedName: defaultName, isDefault: true, source })) {
      importedByLocalName.set(defaultName, defaultName);
    }
  }

  if (importedByLocalName.size === 0) {
    return used;
  }

  // Angle-bracket assertions are only legal outside TSX, so parse plain `.ts` carriers as such.
  const scriptKind = extension === ".ts" || extension === ".mts" || extension === ".cts" ? ts.ScriptKind.TS : ts.ScriptKind.TSX;
  const sourceFile = ts.createSourceFile("example.tsx", content, ts.ScriptTarget.Latest, true, scriptKind);

  function visit(node: ts.Node): void {
    if (used.size === importedByLocalName.size || ts.isImportDeclaration(node)) {
      return;
    }
    const imported = ts.isIdentifier(node) ? importedByLocalName.get(node.text) : undefined;
    if (imported !== undefined && isBindingReferenceIdentifier(node as ts.Identifier)) {
      used.add(imported);
      return;
    }
    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
  return used;
}

function isBindingReferenceIdentifier(node: ts.Identifier): boolean {
  const parent = node.parent;

  // `{ Widget }` reads the binding, while `{ Widget: "label" }`, `obj.Widget`,
  // declarations, and labels merely reuse its spelling in a non-reference role.
  if (ts.isShorthandPropertyAssignment(parent) && parent.name === node) {
    return true;
  }
  if ("name" in parent && parent.name === node) {
    return false;
  }
  if (
    (ts.isPropertyAccessExpression(parent) && parent.name === node) ||
    (ts.isQualifiedName(parent) && parent.right === node) ||
    (ts.isBindingElement(parent) && parent.propertyName === node) ||
    (ts.isLabeledStatement(parent) && parent.label === node) ||
    ((ts.isBreakStatement(parent) || ts.isContinueStatement(parent)) && parent.label === node) ||
    (ts.isExportSpecifier(parent) && parent.propertyName === node)
  ) {
    return false;
  }

  return true;
}
