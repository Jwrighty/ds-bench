import { basename, dirname, extname, join } from "node:path";
import { isExampleCarrier } from "./example-carriers.ts";
import { escapeRegExp, isRecord, type TextFile } from "./file-system.ts";
import { listNamedPackages, owningPackageRoot } from "./package-ownership.ts";

export const COMPONENT_NAME = /^[A-Z][A-Za-z0-9]*$/;
const SOURCE_MODULE_EXTENSIONS = [".ts", ".tsx", ".js", ".jsx", ".mts", ".cts", ".d.ts", ".mjs", ".cjs"] as const;

export type ComponentInventory = {
  components: string[];
};

export type PublicPackage = {
  name: string;
  rootRelativePath: string;
  packageJsonPath: string;
  declaredEntryRelativePaths: string[];
  sourceEntryRelativePaths: string[];
};

export type ExportedSymbol = {
  name: string;
  filePath: string;
  relativePath: string;
  declaration: string;
  leadingComment: string;
  kind: "value" | "type";
};

export type ComponentImport = {
  importedName: string;
  localName: string;
  /** `import Button from`, as opposed to `import { Button } from`. */
  isDefault: boolean;
  /** Module specifier the component is imported from. */
  source: string;
};

export type LibraryPackageScopeOptions = {
  includeRootFiles?: boolean;
};

export function getExportedComponents(files: TextFile[]): ComponentInventory {
  const components = new Set(
    getExportedComponentSymbols(files)
      .map((symbol) => symbol.name),
  );

  return {
    components: Array.from(components).sort(),
  };
}

export function getExportedComponentSymbols(files: TextFile[]): ExportedSymbol[] {
  return getExportedSymbols(files).filter((symbol) => symbol.kind === "value" && COMPONENT_NAME.test(symbol.name));
}

export function getExportedSymbols(files: TextFile[]): ExportedSymbol[] {
  const publicPackage = getPublicPackage(files);
  if (publicPackage && publicPackage.sourceEntryRelativePaths.length > 0) {
    return collectPublicEntrySymbols(files, publicPackage.sourceEntryRelativePaths);
  }

  const symbols = new Map<string, ExportedSymbol>();
  // Without a readable entry point, every export in the package is a candidate. Sibling and
  // nested packages are not: their components belong to them.
  const packages = listNamedPackages(files);
  const packageFiles = publicPackage
    ? files.filter((file) => owningPackageRoot(packages, file.relativePath) === publicPackage.rootRelativePath)
    : files;

  for (const file of packageFiles.filter((file) => !isExampleCarrier(file.relativePath))) {
    const declarationPattern =
      /(?<comment>\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*(?:\/\/[^\n]*\n\s*)*)?\bexport\s+(?:declare\s+)?(?<kind>function|class|const|let|var|type|interface)\s+(?<name>[A-Za-z_$][A-Za-z0-9_$]*)\b/g;

    for (const match of file.content.matchAll(declarationPattern)) {
      const name = match.groups?.name;
      if (!name) {
        continue;
      }

      symbols.set(name, {
        name,
        filePath: file.path,
        relativePath: file.relativePath,
        declaration: match[0],
        leadingComment: match.groups?.comment?.trim() ?? "",
        kind: declarationKind(match.groups?.kind),
      });
    }

    for (const match of file.content.matchAll(/\bexport\s+(?<typeOnly>type\s+)?\{\s*(?<specifiers>[^}]+)\s*\}/g)) {
      for (const specifier of stripComments(match.groups?.specifiers ?? "").split(",")) {
        const parsed = parseExportSpecifier(specifier);
        const exported = parsed?.exportedName;
        if (!parsed || !exported || symbols.has(exported)) {
          continue;
        }

        symbols.set(exported, {
          name: exported,
          filePath: file.path,
          relativePath: file.relativePath,
          declaration: specifier.trim(),
          leadingComment: findLeadingCommentForName(file.content, exported),
          kind: match.groups?.typeOnly || parsed.typeOnly ? "type" : "value",
        });
      }
    }
  }

  return Array.from(symbols.values()).sort((left, right) => left.name.localeCompare(right.name));
}

/**
 * The component package to audit. `packageName` picks one explicitly, for repositories that publish
 * several; otherwise the published package exporting the most components wins.
 */
export function getPublicPackage(files: TextFile[], packageName = selectedPackages.get(files)): PublicPackage | null {
  const candidates = discoverPackageCandidates(files);
  if (packageName !== undefined) {
    const selected = candidates.find((candidate) => candidate.name === packageName);
    if (!selected) {
      const available = candidates.filter((candidate) => candidate.componentCount > 0).map((candidate) => candidate.name);
      throw new Error(`Package ${packageName} was not found. Packages exporting components: ${available.join(", ") || "none"}`);
    }
    if (selected.sourceEntryRelativePaths.length === 0) {
      throw new Error(`The entry point of ${packageName} does not resolve to source in this checkout, so its exports cannot be listed.`);
    }
    return toPublicPackage(selected);
  }

  if (candidates.length === 0) {
    return null;
  }

  const rootCandidate = candidates.find((candidate) => candidate.rootRelativePath === "");
  if (rootCandidate && rootCandidate.componentCount > 0) {
    return toPublicPackage(rootCandidate);
  }

  const componentCandidates = candidates.filter((candidate) => candidate.componentCount > 0);
  if (componentCandidates.length > 0) {
    componentCandidates.sort((left, right) => {
      const roleDelta = Number(isSupportingPackage(left)) - Number(isSupportingPackage(right));
      if (roleDelta !== 0) {
        return roleDelta;
      }

      const componentDelta = right.componentCount - left.componentCount;
      if (componentDelta !== 0) {
        return componentDelta;
      }

      const nameDelta = packageNameScore(right.name) - packageNameScore(left.name);
      if (nameDelta !== 0) {
        return nameDelta;
      }

      // A canary or wrapper re-exports the library under a longer name (`react-canvas` beside `react`).
      if (left.name.length !== right.name.length) {
        return left.name.length - right.name.length;
      }

      return pathDepth(left.rootRelativePath) - pathDepth(right.rootRelativePath);
    });
    return toPublicPackage(componentCandidates[0]);
  }

  if (rootCandidate) {
    return toPublicPackage(rootCandidate);
  }

  return toPublicPackage(candidates[0]);
}

const selectedPackages = new WeakMap<TextFile[], string>();

/** Pins the package every inventory lookup over `files` resolves to. */
export function selectPublicPackage(files: TextFile[], packageName: string): void {
  selectedPackages.set(files, packageName);
}

/** Icon sets, playgrounds, and unpublished packages export many components but are not the component library. */
function isSupportingPackage(candidate: PackageCandidate): boolean {
  return candidate.isPrivate || /(?:^|[-/])(?:icons?|illustrations?|pictograms?|examples?|templates?)(?:$|-)/i.test(candidate.name);
}

export function getLibraryPackageRootPaths(files: TextFile[]): string[] {
  const candidates = discoverPackageCandidates(files);
  const nonRootCandidates = candidates.filter((candidate) => candidate.rootRelativePath.length > 0);

  if (nonRootCandidates.length === 0) {
    return candidates.some((candidate) => candidate.rootRelativePath === "") ? [""] : [];
  }

  const libraryRoots = nonRootCandidates
    .filter(isLibraryPackageCandidate)
    .map((candidate) => candidate.rootRelativePath)
    .sort();
  const publicRoot = getPublicPackage(files)?.rootRelativePath;
  if (publicRoot) {
    libraryRoots.push(publicRoot);
  }

  return Array.from(new Set(libraryRoots));
}

export function scopeFilesToLibraryPackages(files: TextFile[], options: LibraryPackageScopeOptions = {}): TextFile[] {
  const roots = getLibraryPackageRootPaths(files);
  if (roots.length === 0 || roots.includes("")) {
    return files.filter((file) => !isConsumerWorkspacePath(file.relativePath));
  }

  return files.filter(
    (file) =>
      (options.includeRootFiles === true && isRootLevelPath(file.relativePath)) ||
      roots.some((root) => file.relativePath === root || file.relativePath.startsWith(`${root}/`)),
  );
}

type PackageCandidate = PublicPackage & {
  isPrivate: boolean;
  componentCount: number;
};

const candidatesByFiles = new WeakMap<TextFile[], PackageCandidate[]>();

function discoverPackageCandidates(files: TextFile[]): PackageCandidate[] {
  const cached = candidatesByFiles.get(files);
  if (cached) {
    return cached;
  }

  const filesByPath = mapFilesByRelativePath(files);
  const candidates: PackageCandidate[] = [];

  for (const file of files.filter((candidate) => candidate.relativePath.endsWith("package.json"))) {
    const packageJson = parseJsonObject(file.content);
    if (!packageJson || typeof packageJson.name !== "string") {
      continue;
    }

    const rootRelativePath = normalizeRelativePath(dirname(file.relativePath) === "." ? "" : dirname(file.relativePath));
    const declaredEntryRelativePaths = getDeclaredEntryRelativePaths(rootRelativePath, packageJson);
    if (declaredEntryRelativePaths.length === 0) {
      continue;
    }

    const sourceEntryRelativePaths = getSourceEntryRelativePaths(rootRelativePath, declaredEntryRelativePaths, filesByPath);
    const symbols = collectPublicEntrySymbols(files, sourceEntryRelativePaths);
    candidates.push({
      name: packageJson.name,
      rootRelativePath,
      packageJsonPath: file.relativePath,
      declaredEntryRelativePaths,
      sourceEntryRelativePaths,
      isPrivate: packageJson.private === true,
      componentCount: symbols.filter((symbol) => symbol.kind === "value" && COMPONENT_NAME.test(symbol.name)).length,
    });
  }

  candidates.sort((left, right) => pathDepth(left.rootRelativePath) - pathDepth(right.rootRelativePath));
  candidatesByFiles.set(files, candidates);
  return candidates;
}

function toPublicPackage(candidate: PackageCandidate): PublicPackage {
  return {
    name: candidate.name,
    rootRelativePath: candidate.rootRelativePath,
    packageJsonPath: candidate.packageJsonPath,
    declaredEntryRelativePaths: candidate.declaredEntryRelativePaths,
    sourceEntryRelativePaths: candidate.sourceEntryRelativePaths,
  };
}

/**
 * Shared state for one entry-symbol resolution pass. `resolved` memoizes each file's
 * fully-collected symbols so a barrel that re-exports the same source for several
 * specifiers pays for it once; `inProgress` marks files on the current traversal path
 * so re-export cycles (common in large barrels — MUI/Chakra/Polaris) terminate instead
 * of overflowing the stack.
 */
type SymbolResolution = {
  filesByPath: Map<string, TextFile>;
  resolved: Map<string, ExportedSymbol[]>;
  inProgress: Set<string>;
  /** Source entry of each package in the checkout, so `export … from "@scope/button"` resolves in a monorepo. */
  workspaceEntries: Map<string, TextFile>;
};

// Every package candidate resolves against the same file list, so they share one resolution pass.
const resolutionsByFiles = new WeakMap<TextFile[], SymbolResolution>();

function getSymbolResolution(files: TextFile[]): SymbolResolution {
  const cached = resolutionsByFiles.get(files);
  if (cached) {
    return cached;
  }

  const filesByPath = mapFilesByRelativePath(files);
  const resolution: SymbolResolution = {
    filesByPath,
    resolved: new Map(),
    inProgress: new Set(),
    workspaceEntries: mapWorkspaceEntries(files, filesByPath),
  };
  resolutionsByFiles.set(files, resolution);
  return resolution;
}

function collectPublicEntrySymbols(files: TextFile[], entryRelativePaths: string[]): ExportedSymbol[] {
  const resolution = getSymbolResolution(files);
  const symbols = new Map<string, ExportedSymbol>();

  for (const entryRelativePath of entryRelativePaths) {
    const entryFile = resolution.filesByPath.get(entryRelativePath);
    if (!entryFile) {
      continue;
    }

    for (const symbol of collectSymbolsFromFile(entryFile, resolution)) {
      symbols.set(symbol.name, symbol);
    }
  }

  return Array.from(symbols.values()).sort((left, right) => left.name.localeCompare(right.name));
}

function collectSymbolsFromFile(file: TextFile, resolution: SymbolResolution): ExportedSymbol[] {
  const cached = resolution.resolved.get(file.relativePath);
  if (cached) {
    return cached;
  }
  if (resolution.inProgress.has(file.relativePath)) {
    // Re-export cycle: break without caching this partial view.
    return [];
  }
  resolution.inProgress.add(file.relativePath);

  const symbols: ExportedSymbol[] = [];
  const declarationPattern =
    /(?<comment>\/\*\*(?:(?!\*\/)[\s\S])*\*\/\s*(?:\/\/[^\n]*\n\s*)*)?\bexport\s+(?:declare\s+)?(?<kind>function|class|const|let|var|type|interface)\s+(?<name>[A-Za-z_$][A-Za-z0-9_$]*)\b/g;

  for (const match of file.content.matchAll(declarationPattern)) {
    const name = match.groups?.name;
    if (!name) {
      continue;
    }

    symbols.push({
      name,
      filePath: file.path,
      relativePath: file.relativePath,
      declaration: match[0],
      leadingComment: match.groups?.comment?.trim() ?? "",
      kind: declarationKind(match.groups?.kind),
    });
  }

  const namedExportPattern = /\bexport\s+(?<typeOnly>type\s+)?\{\s*(?<specifiers>[^}]+)\s*\}(?:\s*from\s*["'](?<source>[^"']+)["'])?/g;
  for (const match of file.content.matchAll(namedExportPattern)) {
    const specifiers = match.groups?.specifiers ?? "";
    const source = match.groups?.source;
    const sourceFile = source ? resolveSourceFile(file.relativePath, source, resolution) : file;
    const statementTypeOnly = Boolean(match.groups?.typeOnly);

    for (const specifier of stripComments(specifiers).split(",")) {
      const parsed = parseExportSpecifier(specifier);
      if (!parsed) {
        continue;
      }

      const typeOnly = statementTypeOnly || parsed.typeOnly;
      const resolved = sourceFile ? findDeclaredSymbol(sourceFile, parsed.localName, resolution) : null;
      const declaringFile = sourceFile ?? file;
      symbols.push(
        resolved
          ? { ...resolved, name: parsed.exportedName, kind: typeOnly ? "type" : resolved.kind }
          : {
              name: parsed.exportedName,
              filePath: declaringFile.path,
              relativePath: declaringFile.relativePath,
              declaration: specifier.trim(),
              leadingComment: findLeadingCommentForName(declaringFile.content, parsed.localName),
              kind: typeOnly ? "type" : "value",
            },
      );
    }
  }

  const exportStarPattern = /\bexport\s+\*\s+from\s*["'](?<source>[^"']+)["']/g;
  for (const match of file.content.matchAll(exportStarPattern)) {
    const source = match.groups?.source;
    const sourceFile = source ? resolveSourceFile(file.relativePath, source, resolution) : null;
    if (sourceFile) {
      symbols.push(...collectSymbolsFromFile(sourceFile, resolution));
    }
  }

  // `export * as Dialog from "./dialog"` publishes one namespaced component whose parts are its members.
  for (const match of file.content.matchAll(/\bexport\s+\*\s+as\s+(?<name>[A-Za-z_$][\w$]*)\s+from\s*["'](?<source>[^"']+)["']/g)) {
    const declaringFile = resolveSourceFile(file.relativePath, match.groups?.source ?? "", resolution) ?? file;
    symbols.push({
      name: match.groups?.name ?? "",
      filePath: declaringFile.path,
      relativePath: declaringFile.relativePath,
      declaration: match[0],
      leadingComment: "",
      kind: "value",
    });
  }

  // A CommonJS entry that forwards wholesale to a source barrel (`module.exports = require("./components")`).
  for (const match of file.content.matchAll(/\bmodule\.exports\s*=\s*require\(\s*["'](?<source>[^"']+)["']\s*\)/g)) {
    const sourceFile = resolveSourceFile(file.relativePath, match.groups?.source ?? "", resolution);
    if (sourceFile) {
      symbols.push(...collectSymbolsFromFile(sourceFile, resolution));
    }
  }

  resolution.inProgress.delete(file.relativePath);
  resolution.resolved.set(file.relativePath, symbols);
  return symbols;
}

function findDeclaredSymbol(file: TextFile, name: string, resolution: SymbolResolution): ExportedSymbol | null {
  if (name === "default") {
    return findDefaultExport(file, resolution);
  }

  for (const symbol of collectSymbolsFromFile(file, resolution)) {
    if (symbol.name === name) {
      return symbol;
    }
  }

  const declaration = findLocalDeclaration(file, name);
  return declaration ? { ...declaration, name } : null;
}

/** Follows `export default X` (and wrappers such as `export default forwardRef(X)`) to X's declaration. */
function findDefaultExport(file: TextFile, resolution: SymbolResolution, visited = new Set<TextFile>()): ExportedSymbol | null {
  if (visited.has(file)) {
    return null;
  }
  visited.add(file);

  const reExport = /\bexport\s*\{\s*default\s*\}\s*from\s*["']([^"']+)["']/.exec(file.content)?.[1];
  if (reExport) {
    const sourceFile = resolveSourceFile(file.relativePath, reExport, resolution);
    return sourceFile ? findDefaultExport(sourceFile, resolution, visited) : null;
  }

  const inline = /\bexport\s+default\s+(?:async\s+)?(?:function|class)\s+([A-Za-z_$][\w$]*)/.exec(file.content)?.[1];
  if (inline) {
    return findLocalDeclaration(file, inline);
  }

  const statement = new RegExp(`(?<comment>${DOC_COMMENT})?\\bexport\\s+default\\s+(?<expression>[^;\\n]+)`).exec(file.content);
  const exportComment = statement?.groups?.comment?.trim() ?? "";
  for (const [identifier] of (statement?.groups?.expression ?? "").matchAll(/[A-Za-z_$][\w$]*/g)) {
    const declaration = findLocalDeclaration(file, identifier);
    if (declaration) {
      // The export statement is often where a component is documented or deprecated.
      return { ...declaration, leadingComment: [declaration.leadingComment, exportComment].filter(Boolean).join("\n") };
    }

    const importPattern = new RegExp(`\\bimport\\s+${escapeRegExp(identifier)}\\b[^;]*?from\\s*["']([^"']+)["']`);
    const source = importPattern.exec(file.content)?.[1];
    const sourceFile = source ? resolveSourceFile(file.relativePath, source, resolution) : null;
    if (sourceFile) {
      return findDefaultExport(sourceFile, resolution, visited);
    }
  }

  return null;
}

/** Local names of JSX elements rendered in `content`, e.g. `<Button>` or `<Dialog.Root>` -> the imported root name. */
export function getRenderedComponentNames(content: string): Set<string> {
  const names = new Set<string>();

  for (const match of content.matchAll(/<([A-Z][A-Za-z0-9]*)(?:\.|\s|>|\/)/g)) {
    names.add(match[1]);
  }

  return names;
}

/** Component-shaped default and named imports (aliasing-aware) across every `import` statement in `content`. */
export function getComponentImports(content: string): ComponentImport[] {
  const imports: ComponentImport[] = [];

  for (const match of content.matchAll(/\bimport\s+([^;]+?)\s+from\s+["']([^"']+)["']/g)) {
    const clause = match[1].trim();
    const source = match[2];
    const namedMatch = clause.match(/\{([^}]+)\}/);
    const defaultMatch = clause.match(/^([A-Z][A-Za-z0-9]*)\b/);

    if (defaultMatch) {
      imports.push({ importedName: defaultMatch[1], localName: defaultMatch[1], isDefault: true, source });
    }

    if (!namedMatch) {
      continue;
    }

    for (const specifier of namedMatch[1].split(",")) {
      const parts = specifier.trim().split(/\s+as\s+/);
      const importedName = parts[0]?.trim();
      const localName = (parts[1] ?? parts[0])?.trim();
      if (importedName && localName && COMPONENT_NAME.test(importedName) && COMPONENT_NAME.test(localName)) {
        imports.push({ importedName, localName, isDefault: false, source });
      }
    }
  }

  return imports;
}

/**
 * One JSDoc block and any line comments between it and the declaration. It must not run past its
 * own terminator, or an earlier block's tags would be credited to a later declaration.
 */
const DOC_COMMENT = String.raw`/\*\*(?:(?!\*/)[\s\S])*\*/\s*(?://[^\n]*\n\s*)*`;

function findLeadingCommentForName(content: string, name: string): string {
  const escapedName = escapeRegExp(name);
  const declaration = new RegExp(
    `${DOC_COMMENT}(?:export\\s+(?:default\\s+)?)?(?:declare\\s+)?(?:async\\s+)?(?:function|class|const|let|var|type|interface)\\s+${escapedName}\\b`,
  );
  return declaration.exec(content)?.[0] ?? "";
}

function findLocalDeclaration(file: TextFile, name: string): ExportedSymbol | null {
  const escapedName = escapeRegExp(name);
  const declaration = new RegExp(
    `(?<comment>${DOC_COMMENT})?\\b(?:export\\s+(?:default\\s+)?)?(?:declare\\s+)?(?:async\\s+)?(?<kind>function|class|const|let|var|type|interface)\\s+${escapedName}\\b`,
  );
  const match = declaration.exec(file.content);
  if (!match) {
    return null;
  }

  return {
    name,
    filePath: file.path,
    relativePath: file.relativePath,
    declaration: match[0],
    leadingComment: match.groups?.comment?.trim() ?? "",
    kind: declarationKind(match.groups?.kind),
  };
}

function declarationKind(kind: string | undefined): ExportedSymbol["kind"] {
  return kind === "type" || kind === "interface" ? "type" : "value";
}

/** Removes comments so prose inside an export list (`// Utilities`) is never read as a specifier. */
function stripComments(value: string): string {
  return value.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/[^\n]*/g, "");
}

function parseExportSpecifier(specifier: string): { localName: string; exportedName: string; typeOnly: boolean } | null {
  const trimmed = specifier.trim();
  const typeOnly = /^type\s+(?!as\b)/.test(trimmed);
  const withoutType = typeOnly ? trimmed.replace(/^type\s+/, "") : trimmed;
  if (withoutType.length === 0) {
    return null;
  }

  const parts = withoutType.split(/\s+as\s+/);
  const localName = parts[0]?.trim();
  const exportedName = (parts[1] ?? parts[0])?.trim();
  if (!localName || !exportedName) {
    return null;
  }

  return { localName, exportedName, typeOnly };
}

function resolveSourceFile(currentRelativePath: string, specifier: string, resolution: SymbolResolution): TextFile | null {
  return (
    resolveLocalSourceFile(currentRelativePath, specifier, resolution.filesByPath) ??
    resolution.workspaceEntries.get(specifier) ??
    null
  );
}

function mapWorkspaceEntries(files: TextFile[], filesByPath: Map<string, TextFile>): Map<string, TextFile> {
  const entries = new Map<string, TextFile>();

  for (const file of files) {
    if (basename(file.relativePath) !== "package.json") {
      continue;
    }

    const packageJson = parseJsonObject(file.content);
    if (typeof packageJson?.name !== "string") {
      continue;
    }

    const root = normalizeRelativePath(dirname(file.relativePath) === "." ? "" : dirname(file.relativePath));
    const [entry] = getSourceEntryRelativePaths(root, getDeclaredEntryRelativePaths(root, packageJson), filesByPath);
    const entryFile = entry === undefined ? undefined : filesByPath.get(entry);
    if (entryFile && !entries.has(packageJson.name)) {
      entries.set(packageJson.name, entryFile);
    }
  }

  return entries;
}

export function resolveLocalSourceFile(currentRelativePath: string, specifier: string, filesByPath: Map<string, TextFile>): TextFile | null {
  if (!specifier.startsWith(".")) {
    return null;
  }

  const basePath = normalizeRelativePath(join(dirname(currentRelativePath), specifier));
  return findModuleFile(basePath, filesByPath);
}

function findModuleFile(basePath: string, filesByPath: Map<string, TextFile>): TextFile | null {
  // ESM-style TypeScript imports name the emitted file (`./button.js`) while the checkout holds `button.tsx`.
  const emittedStem = basePath.replace(/\.[cm]?jsx?$/, "");
  const candidates = [
    basePath,
    ...(emittedStem === basePath ? [] : SOURCE_MODULE_EXTENSIONS.map((extension) => `${emittedStem}${extension}`)),
    ...SOURCE_MODULE_EXTENSIONS.map((extension) => `${basePath}${extension}`),
    ...SOURCE_MODULE_EXTENSIONS.map((extension) => join(basePath, `index${extension}`)),
  ].map(normalizeRelativePath);

  for (const candidate of candidates) {
    const file = filesByPath.get(candidate);
    if (file) {
      return file;
    }
  }

  return null;
}

function getDeclaredEntryRelativePaths(rootRelativePath: string, packageJson: Record<string, unknown>): string[] {
  const entries = new Set<string>();
  const exportsValue = rootExportValue(packageJson.exports);

  for (const entry of collectEntryTargets(exportsValue)) {
    entries.add(joinRelativePath(rootRelativePath, entry));
  }

  for (const field of ["types", "typings", "module", "main"] as const) {
    const value = packageJson[field];
    if (typeof value === "string") {
      entries.add(joinRelativePath(rootRelativePath, value));
    }
  }

  return Array.from(entries).filter((entry) => entry.length > 0).sort();
}

function rootExportValue(exportsValue: unknown): unknown {
  if (!isRecord(exportsValue)) {
    return exportsValue;
  }

  const keys = Object.keys(exportsValue);
  const hasSubpathKeys = keys.some((key) => key === "." || key.startsWith("./"));
  return hasSubpathKeys ? exportsValue["."] : exportsValue;
}

export function collectEntryTargets(value: unknown): string[] {
  if (typeof value === "string") {
    return value.includes("*") ? [] : [value];
  }

  if (Array.isArray(value)) {
    return value.flatMap(collectEntryTargets);
  }

  if (!isRecord(value)) {
    return [];
  }

  return Object.values(value).flatMap(collectEntryTargets);
}

function getSourceEntryRelativePaths(
  rootRelativePath: string,
  declaredEntryRelativePaths: string[],
  filesByPath: Map<string, TextFile>,
): string[] {
  const entries = new Set<string>();

  for (const declaredEntry of declaredEntryRelativePaths) {
    for (const candidate of sourceEntryCandidates(rootRelativePath, declaredEntry)) {
      if (filesByPath.has(candidate)) {
        entries.add(candidate);
      }
    }
  }

  for (const fallback of ["src/index.ts", "src/index.tsx", "index.ts", "index.tsx", "src/index.d.ts", "index.d.ts"]) {
    const candidate = joinRelativePath(rootRelativePath, fallback);
    if (filesByPath.has(candidate)) {
      entries.add(candidate);
    }
  }

  return Array.from(entries).sort();
}

export function sourceEntryCandidates(rootRelativePath: string, declaredEntry: string): string[] {
  const candidates = new Set<string>();
  const normalized = normalizeRelativePath(declaredEntry);
  candidates.add(normalized);

  const withoutDeclarationExtension = normalized.replace(/\.d\.ts$/, ".ts").replace(/\.(js|jsx|mjs|cjs)$/, ".ts");
  candidates.add(withoutDeclarationExtension);
  candidates.add(withoutDeclarationExtension.replace(/\.ts$/, ".tsx"));

  if (normalized.includes("/dist/")) {
    const sourcePath = withoutDeclarationExtension.replace("/dist/", "/src/");
    candidates.add(sourcePath);
    candidates.add(sourcePath.replace(/\.ts$/, ".tsx"));
  }

  if (extname(normalized) === "") {
    for (const extension of SOURCE_MODULE_EXTENSIONS) {
      candidates.add(`${normalized}${extension}`);
    }
  }

  const sourceIndex = joinRelativePath(rootRelativePath, "src/index.ts");
  if (normalized.endsWith("/dist/index.d.ts") || normalized.endsWith("/dist/index.js")) {
    candidates.add(sourceIndex);
    candidates.add(sourceIndex.replace(/\.ts$/, ".tsx"));
  }

  return Array.from(candidates).map(normalizeRelativePath);
}

function parseJsonObject(content: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(content) as unknown;
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function mapFilesByRelativePath(files: TextFile[]): Map<string, TextFile> {
  return new Map(files.map((file) => [normalizeRelativePath(file.relativePath), file]));
}

function joinRelativePath(rootRelativePath: string, childPath: string): string {
  const cleanedChild = childPath.replace(/^\.\//, "");
  return normalizeRelativePath(rootRelativePath.length === 0 ? cleanedChild : join(rootRelativePath, cleanedChild));
}

function normalizeRelativePath(path: string): string {
  return path.replace(/\\/g, "/").replace(/^\.\//, "");
}

function isRootLevelPath(path: string): boolean {
  return !path.includes("/");
}

function packageNameScore(packageName: string): number {
  return /\b(?:react|ui|components?)\b|(?:^|[-/])react(?:$|[-/])|(?:^|[-/])ui(?:$|[-/])|(?:^|[-/])components?(?:$|[-/])/i.test(packageName)
    ? 1
    : 0;
}

function pathDepth(path: string): number {
  return path.length === 0 ? 0 : path.split("/").length;
}

function isLibraryPackageCandidate(candidate: PackageCandidate): boolean {
  const [workspaceRoot] = candidate.rootRelativePath.split("/");
  if (isConsumerWorkspaceRoot(workspaceRoot)) {
    return false;
  }

  if (workspaceRoot === "packages") {
    return true;
  }

  return packageNameScore(candidate.name) > 0 || /\b(?:tokens?|theme|design-system)\b/i.test(candidate.name);
}

function isConsumerWorkspacePath(relativePath: string): boolean {
  const [workspaceRoot] = normalizeRelativePath(relativePath).split("/");
  return isConsumerWorkspaceRoot(workspaceRoot);
}

function isConsumerWorkspaceRoot(workspaceRoot: string | undefined): boolean {
  return workspaceRoot === "apps" || workspaceRoot === "examples" || workspaceRoot === "docs";
}
