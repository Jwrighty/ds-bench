import { dirname } from "node:path";
import { mapFilesByRelativePath, resolveLocalSourceFile, type ExportedSymbol } from "./component-inventory.ts";
import { isRecord, type TextFile } from "./file-system.ts";

/** Whether importing `importedName` from `source`, in the file at `fromPath`, reaches this system's export. */
export type SystemImportTest = (importedName: string, source: string, fromPath: string) => boolean;

/**
 * A matching name is not enough: another library's `Button` says nothing about this one. An import
 * counts when it names the audited package, or when it reaches (by relative path or sibling package
 * name) the package that declares the export.
 */
export function createSystemImportTest(files: TextFile[], symbols: ExportedSymbol[], publicPackageName: string | null): SystemImportTest {
  const filesByPath = mapFilesByRelativePath(files);
  const packages = listPackages(files);
  const ownerOf = (relativePath: string) => packages.find(({ root }) => root === "" || relativePath.startsWith(`${root}/`))?.root ?? "";
  const publicRoot = packages.find(({ name }) => name === publicPackageName)?.root;
  const declaringRoots = new Map(symbols.map((symbol) => [symbol.name, ownerOf(symbol.relativePath)]));

  return (importedName, source, fromPath) => {
    if (publicPackageName !== null && isPackageSource(source, publicPackageName)) {
      return true;
    }

    const root = source.startsWith(".")
      ? rootOfRelativeImport(source, fromPath)
      : packages.find(({ name }) => name !== null && isPackageSource(source, name))?.root;
    return root !== undefined && (root === publicRoot || root === declaringRoots.get(importedName));
  };

  function rootOfRelativeImport(source: string, fromPath: string): string | undefined {
    const target = resolveLocalSourceFile(fromPath, source, filesByPath);
    return target ? ownerOf(target.relativePath) : undefined;
  }
}

function isPackageSource(source: string, packageName: string): boolean {
  return source === packageName || source.startsWith(`${packageName}/`);
}

/** Every package in the checkout, most deeply nested first, so the first match owns a path. */
function listPackages(files: TextFile[]): Array<{ name: string | null; root: string }> {
  return files
    .filter((file) => /(?:^|\/)package\.json$/.test(file.relativePath))
    .map((file) => ({ name: readPackageName(file.content), root: dirname(file.relativePath).replace(/^\.$/, "") }))
    .sort((left, right) => right.root.length - left.root.length);
}

function readPackageName(content: string): string | null {
  try {
    const parsed = JSON.parse(content) as unknown;
    return isRecord(parsed) && typeof parsed.name === "string" ? parsed.name : null;
  } catch {
    return null;
  }
}
