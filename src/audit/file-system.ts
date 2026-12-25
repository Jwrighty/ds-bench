import { lstatSync, readdirSync, readFileSync, realpathSync, statSync, type Stats } from "node:fs";
import { basename, extname, isAbsolute, join, relative } from "node:path";
import { EXAMPLE_CARRIER_KINDS } from "./example-carriers.ts";
import { isManifestCarrier } from "./manifest-carriers.ts";
import { isAgentMetadataFile, isLlmsTxtFile } from "./agent-metadata-paths.ts";

export const SOURCE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mts", ".cts", ".mjs", ".cjs"]);
const EXAMPLE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".md", ".mdx"]);
export const STYLE_EXTENSIONS = new Set([".css", ".scss", ".sass", ".less"]);
const DATA_EXTENSIONS = new Set([".json"]);
// `.tokens` is one of the two file extensions the DTCG format module recommends.
const TEXT_EXTENSIONS = new Set([".txt", ".tokens"]);
const SPECIAL_TEXT_FILES = new Set([".cursorrules"]);
/** Build output, caches, and tooling folders that discovery never reads. */
export const IGNORED_DIRECTORIES = new Set([
  ".cache",
  ".claude",
  ".git",
  ".next",
  ".pnpm-store",
  ".scratch",
  ".turbo",
  ".worktrees",
  "build",
  "coverage",
  "dist",
  "node_modules",
  "storybook-static",
]);

export type TextFile = {
  path: string;
  relativePath: string;
  content: string;
};

export type FileDiscoveryOptions = {
  exclude?: string[];
};

export function readJsonFile(path: string): unknown | null {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch {
    return null;
  }
}

export function listTextFiles(root: string, options: FileDiscoveryOptions = {}): TextFile[] {
  const excludeMatchers = (options.exclude ?? []).map(globToRegExp);

  return walk(root, root, excludeMatchers)
    .filter(
      (path) =>
        SOURCE_EXTENSIONS.has(extname(path)) ||
        EXAMPLE_EXTENSIONS.has(extname(path)) ||
        STYLE_EXTENSIONS.has(extname(path)) ||
        DATA_EXTENSIONS.has(extname(path)) ||
        TEXT_EXTENSIONS.has(extname(path)) ||
        SPECIAL_TEXT_FILES.has(basename(path)),
    )
    .map((path) => ({
      path,
      relativePath: relative(root, path),
      content: readFileSync(path, "utf8"),
    }));
}

export function getPackageName(targetPath: string): string {
  const packageJson = readJsonFile(join(targetPath, "package.json"));
  if (isRecord(packageJson) && typeof packageJson.name === "string") {
    return packageJson.name;
  }

  return basename(targetPath);
}

export function detectCarriers(targetPath: string, files: TextFile[]): string[] {
  const carriers = new Set<string>();

  if (files.some((file) => SOURCE_EXTENSIONS.has(extname(file.path)))) {
    carriers.add("TypeScript exports");
  }

  for (const kind of EXAMPLE_CARRIER_KINDS) {
    if (files.some((file) => kind.matches(file.relativePath))) {
      carriers.add(kind.label);
    }
  }

  const packageJson = readJsonFile(join(targetPath, "package.json"));
  if (isRecord(packageJson) && (packageJson.exports || packageJson.types)) {
    carriers.add("package.json exports/types");
  }

  if (files.some((file) => isManifestCarrier(file.relativePath))) {
    carriers.add("manifests");
  }

  if (files.some((file) => isAgentMetadataFile(file.relativePath))) {
    carriers.add("agent metadata files");
  }

  if (files.some((file) => isLlmsTxtFile(file.relativePath))) {
    carriers.add("llms.txt");
  }

  if (files.some((file) => STYLE_EXTENSIONS.has(extname(file.path)))) {
    carriers.add("CSS files");
  }

  if (files.some((file) => /(--[A-Za-z0-9-]+\s*:)|(["']?\$?(?:color|space|spacing|zIndex|z-index)[A-Za-z0-9_.-]*["']?\s*:)/.test(file.content))) {
    carriers.add("token files/CSS custom properties");
  }

  return Array.from(carriers).sort();
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Depth-first walk over a parsed JSON value. Calls `visit` on every node — the root, record
 * values, and array items — with the record-key path from the root (array items keep their
 * parent's path). Recurses into a record's values or an array's items only while `visit`
 * returns true; primitives have no children, so their return value is moot.
 */
export function walkJson(value: unknown, visit: (node: unknown, path: string[]) => boolean): void {
  if (!visit(value, [])) {
    return;
  }

  walkJsonChildren(value, [], visit);
}

function walkJsonChildren(node: unknown, path: string[], visit: (node: unknown, path: string[]) => boolean): void {
  if (Array.isArray(node)) {
    for (const item of node) {
      if (visit(item, path)) {
        walkJsonChildren(item, path, visit);
      }
    }
    return;
  }

  if (!isRecord(node)) {
    return;
  }

  for (const [key, nested] of Object.entries(node)) {
    const nestedPath = [...path, key];
    if (visit(nested, nestedPath)) {
      walkJsonChildren(nested, nestedPath, visit);
    }
  }
}

/** Escapes regex metacharacters so `value` can be embedded literally in a `RegExp`. */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function walk(root: string, baseRoot: string, excludeMatchers: RegExp[]): string[] {
  let entries: string[];
  try {
    entries = readdirSync(root);
  } catch {
    return [];
  }

  return entries.flatMap((entry) => {
    if (IGNORED_DIRECTORIES.has(entry)) {
      return [];
    }

    const path = join(root, entry);
    const relativePath = relative(baseRoot, path).replace(/\\/g, "/");
    if (matchesExclude(relativePath, excludeMatchers)) {
      return [];
    }

    const stat = statWithinRoot(path, baseRoot);
    if (!stat) {
      return [];
    }

    if (stat.isDirectory()) {
      return walk(path, baseRoot, excludeMatchers);
    }

    return stat.isFile() ? [path] : [];
  });
}

/**
 * Stats an entry without letting symlinks break or escape the audit. Dangling links are
 * skipped, linked directories are skipped (their contents are either audited in place or
 * form a cycle), and linked files are followed only while they stay inside the checkout —
 * `CLAUDE.md -> AGENTS.md` is a common, legitimate layout.
 */
function statWithinRoot(path: string, baseRoot: string): Stats | null {
  try {
    const stat = lstatSync(path);
    if (!stat.isSymbolicLink()) {
      return stat;
    }

    const target = statSync(path);
    const fromRoot = relative(realpathSync(baseRoot), realpathSync(path));
    return target.isFile() && !fromRoot.startsWith("..") && !isAbsolute(fromRoot) ? target : null;
  } catch {
    return null;
  }
}

function matchesExclude(relativePath: string, excludeMatchers: RegExp[]): boolean {
  return excludeMatchers.some((matcher) => matcher.test(relativePath));
}

function globToRegExp(glob: string): RegExp {
  const normalized = glob.replace(/\\/g, "/").replace(/^\.\//, "");
  let source = "^";

  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];
    const next = normalized[index + 1];

    if (char === "*" && next === "*") {
      source += ".*";
      index += 1;
    } else if (char === "*") {
      source += "[^/]*";
    } else if (char === "?") {
      source += "[^/]";
    } else {
      source += escapeRegExp(char);
    }
  }

  return new RegExp(`${source}(?:/.*)?$`);
}
