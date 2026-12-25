import { extname, join, dirname } from "node:path";
import { collectEntryTargets, mapFilesByRelativePath, resolveLocalSourceFile, sourceEntryCandidates, type ExportedSymbol } from "./component-inventory.ts";
import { IGNORED_DIRECTORIES, isRecord, SOURCE_EXTENSIONS, type TextFile } from "./file-system.ts";
import { createModuleExportsReader } from "./module-exports.ts";
import { listNamedPackages, owningPackageRoot, type OwnedPackage } from "./package-ownership.ts";

export type SystemImport = {
  importedName: string;
  /** `import Button from`, as opposed to `import { Button } from`. */
  isDefault: boolean;
  source: string;
};

/**
 * - `resolved`: reaches this system's export.
 * - `broken`: points into this system, at a module or name the checkout shows is not there.
 * - `foreign`: another library or app code that happens to use the same name.
 */
export type SystemImportStatus = "resolved" | "broken" | "foreign";

export type SystemImportClassifier = (systemImport: SystemImport, fromPath: string) => SystemImportStatus;

/**
 * Classifies example imports of names this system exports. A matching name is not enough: the
 * import must reach the audited package, or the package that declares the export, and must not be
 * provably broken. What the checkout cannot settle counts as resolved.
 */
export function createSystemImportClassifier(files: TextFile[], symbols: ExportedSymbol[], publicPackageName: string | null): SystemImportClassifier {
  const filesByPath = mapFilesByRelativePath(files);
  const readExports = createModuleExportsReader(filesByPath);
  const packages = listNamedPackages(files);
  const publicRoot = packages.find(({ name }) => name === publicPackageName)?.root;
  const declaringRoots = new Map(symbols.map((symbol) => [symbol.name, owningPackageRoot(packages, symbol.relativePath)]));
  const isSystemRoot = (root: string, name: string) => root === publicRoot || root === declaringRoots.get(name);

  return (systemImport, fromPath) => {
    const { importedName, isDefault, source } = systemImport;
    if (source.startsWith(".")) {
      return classifyRelative(systemImport, fromPath);
    }

    const target = packages.find(({ name }) => source === name || source.startsWith(`${name}/`));
    if (!target || !isSystemRoot(target.root, importedName)) {
      return "foreign";
    }
    // The inventory already lists what the audited package's root entry exports.
    if (source === publicPackageName && !isDefault) {
      return "resolved";
    }

    const modules = packageModules(target, source.slice(target.name.length));
    return modules === null ? "broken" : classifyModules(systemImport, modules);
  };

  function classifyRelative(systemImport: SystemImport, fromPath: string): SystemImportStatus {
    const target = resolveLocalSourceFile(fromPath, systemImport.source, filesByPath);
    const targetPath = target?.relativePath ?? join(dirname(fromPath), systemImport.source).replace(/\\/g, "/");
    if (targetPath.startsWith("../") || !isSystemRoot(owningPackageRoot(packages, targetPath), systemImport.importedName)) {
      return "foreign";
    }
    if (target) {
      return classifyModules(systemImport, [target]);
    }

    // Build output and non-JavaScript modules are never read, so their absence proves nothing.
    const extension = extname(targetPath);
    const unreadable = targetPath.split("/").some((segment) => IGNORED_DIRECTORIES.has(segment)) || (extension !== "" && !SOURCE_EXTENSIONS.has(extension));
    return unreadable ? "resolved" : "broken";
  }

  function classifyModules({ importedName, isDefault }: SystemImport, modules: TextFile[]): SystemImportStatus {
    const name = isDefault ? "default" : importedName;
    const exportsOfModules = modules.map(readExports);
    const disproved = modules.length > 0 && exportsOfModules.every(({ names, complete }) => complete && !names.has(name));
    return disproved ? "broken" : "resolved";
  }

  /** Source files a package path may load, or `null` when the package's exports map forbids it. */
  function packageModules({ root, packageJson }: OwnedPackage, subpath: string): TextFile[] | null {
    const published = isRecord(packageJson.publishConfig) ? packageJson.publishConfig.exports : undefined;
    const maps = [packageJson.exports, published].filter((map) => map !== undefined && map !== null);
    if (maps.length === 0) {
      const file = subpath === "" ? null : resolveLocalSourceFile("index.ts", `./${join(root, `.${subpath}`)}`, filesByPath);
      return file ? [file] : [];
    }

    const targets = maps.map((map) => exportsMapTargets(map, `.${subpath}`));
    if (targets.every((target) => target === null)) {
      return null;
    }
    return targets
      .flatMap((target) => target ?? [])
      .flatMap((target) => sourceEntryCandidates(root, join(root, target)))
      .flatMap((path) => filesByPath.get(path) ?? []);
  }
}

/** File targets an exports map gives for `subpath` (`.` or `./button`), or `null` when it exposes none. */
function exportsMapTargets(map: unknown, subpath: string): string[] | null {
  const hasSubpaths = isRecord(map) && Object.keys(map).some((key) => key.startsWith("."));
  if (!hasSubpaths) {
    return subpath === "." ? collectEntryTargets(map) : null;
  }

  if (Object.hasOwn(map, subpath)) {
    return map[subpath] === null ? null : collectEntryTargets(map[subpath]);
  }

  // Node picks the pattern with the longest prefix before its `*`.
  const match = Object.keys(map)
    .filter((key) => key.includes("*"))
    .map((key) => ({ key, prefix: key.slice(0, key.indexOf("*")), suffix: key.slice(key.indexOf("*") + 1) }))
    .filter(({ prefix, suffix }) => subpath.length > prefix.length + suffix.length && subpath.startsWith(prefix) && subpath.endsWith(suffix))
    .sort((left, right) => right.prefix.length - left.prefix.length || right.key.length - left.key.length)[0];
  if (!match || map[match.key] === null) {
    return null;
  }

  const wildcard = subpath.slice(match.prefix.length, subpath.length - match.suffix.length);
  return collectEntryTargets(replaceWildcard(map[match.key], wildcard));
}

function replaceWildcard(value: unknown, wildcard: string): unknown {
  if (typeof value === "string") {
    return value.replaceAll("*", wildcard);
  }
  if (Array.isArray(value)) {
    return value.map((item) => replaceWildcard(item, wildcard));
  }
  return isRecord(value) ? Object.fromEntries(Object.entries(value).map(([key, nested]) => [key, replaceWildcard(nested, wildcard)])) : value;
}
