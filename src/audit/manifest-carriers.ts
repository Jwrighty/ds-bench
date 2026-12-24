import { basename } from "node:path";
import ts from "typescript";
import { isRecord, walkJson, type TextFile } from "./file-system.ts";

/** A manifest carrier with its structured content, parsed once per audit. */
export type Manifest = {
  relativePath: string;
  value: unknown;
};

/** JSON object keys that manifest/metadata records conventionally use to name an export or component. */
export const MANIFEST_NAME_FIELDS = ["name", "displayName", "exportName", "component"] as const;
const MANIFEST_DESCRIPTION_FIELDS = new Set([
  "description",
  "documentation",
  "docs",
  "purpose",
  "summary",
  "usage",
  "whentouse",
]);

/** Whether `record` names `exportName` via a bare key or one of the conventional name fields. */
export function recordNamesExport(record: Record<string, unknown>, exportName: string): boolean {
  if (Object.hasOwn(record, exportName)) {
    return true;
  }

  return Object.entries(record).some(
    ([key, nested]) => (MANIFEST_NAME_FIELDS as readonly string[]).includes(key) && nested === exportName,
  );
}

/**
 * The members of `names` that a manifest both names and *describes*: a record that names the
 * export and carries at least one free-text field (a `{ Button: "..." }` map, a
 * `{ name, description }` record, a `{ Button: { description }}` descriptor). A name-only
 * inventory entry (`{ "name": "Button" }`) names but does not describe, so it earns no
 * documentation credit.
 */
export function getDescribedNames(manifest: Manifest, names: Set<string>): Set<string> {
  const described = new Set<string>();

  walkJson(manifest.value, (node) => {
    if (!isRecord(node)) {
      return true;
    }

    const describesItself = recordHasDescription(node);
    for (const [key, nested] of Object.entries(node)) {
      if (names.has(key) && (describesItself || hasMultiwordText(nested) || (isRecord(nested) && recordHasDescription(nested)))) {
        described.add(key);
      }
      if (describesItself && isNameField(key) && typeof nested === "string" && names.has(nested)) {
        described.add(nested);
      }
    }

    return true;
  });

  return described;
}

/** The members of `names` that a manifest mentions as a record key, a name field, or a listed string. */
export function getCoveredNames(manifest: Manifest, names: Set<string>): Set<string> {
  const covered = new Set<string>();
  const byRegistryName = isShadcnRegistry(manifest) ? new Map(Array.from(names, (name) => [toRegistryName(name), name])) : null;

  walkJson(manifest.value, (node) => {
    if (typeof node === "string") {
      if (names.has(node)) {
        covered.add(node);
      }
      return false;
    }

    if (isRecord(node)) {
      for (const key of Object.keys(node)) {
        if (names.has(key)) {
          covered.add(key);
        }
      }

      const registryName = typeof node.name === "string" ? byRegistryName?.get(toRegistryName(node.name)) : undefined;
      if (registryName) {
        covered.add(registryName);
      }
    }

    return true;
  });

  return covered;
}

function isNameField(key: string): boolean {
  return (MANIFEST_NAME_FIELDS as readonly string[]).includes(key);
}

// shadcn registries name items in kebab-case (`alert-dialog`) while the code exports `AlertDialog`.
function toRegistryName(name: string): string {
  return name.replace(/-/g, "").toLowerCase();
}

function recordHasDescription(record: Record<string, unknown>): boolean {
  return Object.entries(record).some(
    ([key, nested]) => MANIFEST_DESCRIPTION_FIELDS.has(normalizeManifestField(key)) && hasMultiwordText(nested),
  );
}

function normalizeManifestField(value: string): string {
  return value.toLowerCase().replace(/[^a-z]/g, "");
}

function hasMultiwordText(value: unknown): boolean {
  return typeof value === "string" && /[A-Za-z]/.test(value) && /\S\s+\S/.test(value);
}

/**
 * Whether `relativePath` is conventionally a manifest: any JSON file whose name mentions
 * "manifest" (including `custom-elements-manifest.json`), the `components.json`,
 * `component-metadata.json`, `custom-elements.json`, and `registry.json` names, a
 * `storybook*.json` file, or a per-component metadata file (`Button.docs.json`,
 * `Button.doc.mjs`, `Button.meta.ts`).
 */
export function isManifestCarrier(relativePath: string): boolean {
  const fileName = basename(relativePath).toLowerCase();
  if (isMetadataModule(relativePath)) {
    return true;
  }

  return (
    fileName.endsWith(".json") &&
    (fileName.includes("manifest") ||
      MANIFEST_FILE_NAMES.has(fileName) ||
      fileName.endsWith(".docs.json") ||
      fileName.startsWith("storybook"))
  );
}

const MANIFEST_FILE_NAMES = new Set(["components.json", "component-metadata.json", "custom-elements.json", "registry.json"]);

/** Per-component metadata authored as a module that exports an object literal. */
export function isMetadataModule(relativePath: string): boolean {
  return /[^/]\.(?:meta|docs?)\.[cm]?[jt]s$/.test(relativePath);
}

/** Every manifest in the checkout, parsed, minus same-named files that describe something else. */
export function getManifests(files: TextFile[]): Manifest[] {
  return files.flatMap((file) => {
    if (!isManifestCarrier(file.relativePath)) {
      return [];
    }

    const value = isMetadataModule(file.relativePath) ? readExportedLiterals(file.content) : parseJson(file.content);
    return value === undefined || isUnrelatedManifest(value) ? [] : [{ relativePath: file.relativePath, value }];
  });
}

/**
 * Same file name, different job: a web-app `manifest.json`, the shadcn *consumer* config
 * `components.json` (aliases and Tailwind paths, no components), or a JSON Schema.
 */
function isUnrelatedManifest(value: unknown): boolean {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (Array.isArray(value.icons) && (Object.hasOwn(value, "start_url") || Object.hasOwn(value, "display"))) ||
    (isRecord(value.aliases) && (Object.hasOwn(value, "tailwind") || Object.hasOwn(value, "style"))) ||
    (typeof value.$schema === "string" && value.$schema.includes("json-schema.org"))
  );
}

function isShadcnRegistry(manifest: Manifest): boolean {
  return basename(manifest.relativePath) === "registry.json" && isRecord(manifest.value) && Array.isArray(manifest.value.items);
}

function parseJson(content: string): unknown {
  try {
    return JSON.parse(content) as unknown;
  } catch {
    return undefined;
  }
}

/** The object literals a module declares at its top level, as plain data. Nothing is executed. */
function readExportedLiterals(content: string): unknown[] {
  const sourceFile = ts.createSourceFile("metadata.ts", content, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  return sourceFile.statements.flatMap((statement) => {
    if (ts.isVariableStatement(statement)) {
      return statement.declarationList.declarations.flatMap((declaration) => literalObject(declaration.initializer));
    }
    return ts.isExportAssignment(statement) ? literalObject(statement.expression) : [];
  });
}

function literalObject(expression: ts.Expression | undefined): unknown[] {
  const value = expression ? literalValue(expression) : undefined;
  return isRecord(value) ? [value] : [];
}

function literalValue(expression: ts.Expression): unknown {
  if (ts.isAsExpression(expression) || ts.isSatisfiesExpression(expression) || ts.isParenthesizedExpression(expression)) {
    return literalValue(expression.expression);
  }
  if (ts.isStringLiteralLike(expression)) {
    return expression.text;
  }
  if (ts.isNumericLiteral(expression)) {
    return Number(expression.text);
  }
  if (expression.kind === ts.SyntaxKind.TrueKeyword || expression.kind === ts.SyntaxKind.FalseKeyword) {
    return expression.kind === ts.SyntaxKind.TrueKeyword;
  }
  if (ts.isArrayLiteralExpression(expression)) {
    return expression.elements.map(literalValue);
  }
  if (ts.isObjectLiteralExpression(expression)) {
    const entries = expression.properties.flatMap((property): Array<[string, unknown]> =>
      ts.isPropertyAssignment(property) && (ts.isIdentifier(property.name) || ts.isStringLiteral(property.name))
        ? [[property.name.text, literalValue(property.initializer)]]
        : [],
    );
    return Object.fromEntries(entries);
  }

  return undefined;
}
