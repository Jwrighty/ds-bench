import { dirname } from "node:path";
import { isRecord, type TextFile } from "./file-system.ts";

export type OwnedPackage = {
  name: string;
  /** Directory of its package.json, relative to the target; `""` for the target itself. */
  root: string;
  packageJson: Record<string, unknown>;
};

/**
 * Every named package in the checkout, most deeply nested first, so the first one containing a path
 * owns it. An unnamed package.json (`{ "type": "module" }`) sets module options for its folder but
 * does not start another package.
 */
export function listNamedPackages(files: TextFile[]): OwnedPackage[] {
  return files
    .filter((file) => /(?:^|\/)package\.json$/.test(file.relativePath))
    .flatMap((file) => {
      const packageJson = parsePackageJson(file.content);
      return typeof packageJson?.name === "string"
        ? [{ name: packageJson.name, root: dirname(file.relativePath).replace(/^\.$/, ""), packageJson }]
        : [];
    })
    .sort((left, right) => right.root.length - left.root.length);
}

/** Root of the package a path belongs to; `""` when no nested package claims it. */
export function owningPackageRoot(packages: OwnedPackage[], relativePath: string): string {
  return packages.find(({ root }) => root === "" || relativePath.startsWith(`${root}/`))?.root ?? "";
}

function parsePackageJson(content: string): Record<string, unknown> | null {
  try {
    const parsed = JSON.parse(content) as unknown;
    return isRecord(parsed) ? parsed : null;
  } catch {
    return null;
  }
}
