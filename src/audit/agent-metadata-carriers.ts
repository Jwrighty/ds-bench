import { dirname, extname, join, normalize } from "node:path";
import { getComponentImports, getPublicPackage, getRenderedComponentNames, COMPONENT_NAME } from "./component-inventory.ts";
import { isRecord, walkJson, type TextFile } from "./file-system.ts";
import { isAgentContextFile, isAgentMetadataFile, LLMS_TXT_FILE_PATTERN } from "./agent-metadata-paths.ts";

const COMMON_NON_COMPONENT_WORDS = new Set([
  "AGENTS",
  "API",
  "CSS",
  "CLAUDE",
  "CLI",
  "DESIGN",
  "HTML",
  "HTTP",
  "HTTPS",
  "JSON",
  "JavaScript",
  "MCP",
  "MDX",
  "React",
  "TanStack",
  "TypeScript",
  "URL",
  "URLs",
]);
/** Fence languages that can show component code; `""` is an unlabelled fence. */
const COMPONENT_CODE_LANGUAGES = new Set(["", "tsx", "jsx", "ts", "js", "typescript", "javascript", "html", "vue", "svelte", "mdx"]);

/** Platform and React names that read like components but never belong to a design system. */
const PLATFORM_NAMES = new Set([
  ...["Array", "Boolean", "Date", "Element", "Error", "Event", "Function", "Infinity", "Intl", "Map", "Math", "Node", "Number"],
  ...["Object", "Promise", "Proxy", "Record", "RegExp", "Set", "String", "Symbol", "TypeError", "WeakMap", "WeakSet"],
  ...["Component", "Fragment", "Profiler", "PropsWithChildren", "ReactElement", "ReactNode", "StrictMode", "Suspense"],
  ...["Omit", "Partial", "Pick", "Readonly", "Required"],
]);

/** Stand-ins a guide uses for the reader's own code (`MyCard`, `ComponentName`). */
const PLACEHOLDER_NAME = /^(?:(?:My|Your|Custom|Example)[A-Z]\w*|ComponentName\w*|Foo|Bar|Baz|NewComponent)$/;

export type MetadataCodeExample = {
  file: TextFile;
  index: number;
  content: string;
};

export function getAgentContextFiles(files: TextFile[]): TextFile[] {
  return files.filter((file) => isAgentContextFile(file.relativePath)).sort(byRelativePath);
}

export function getInstructionMetadataFiles(files: TextFile[]): TextFile[] {
  return files.filter((file) => isAgentMetadataFile(file.relativePath)).sort(byRelativePath);
}

export function getLlmsTxtFiles(files: TextFile[]): TextFile[] {
  return files.filter((file) => LLMS_TXT_FILE_PATTERN.test(file.relativePath)).sort(byRelativePath);
}

export function getMetadataCodeExamples(files: TextFile[]): MetadataCodeExample[] {
  return getInstructionMetadataFiles(files).flatMap((file) => extractCodeFences(file));
}

export type ComponentReferences = {
  /** Every component-shaped name the file mentions, in code or prose. */
  mentioned: Set<string>;
  /** The subset mentioned outside code fences, where sample apps define components of their own. */
  mentionedInProse: Set<string>;
  /** Names presented as system components: system imports, code spans, and `<Component>` tags outside examples. */
  claimed: Set<string>;
};

export function getComponentReferences(content: string, packageNames: string[]): ComponentReferences {
  const prose = content.replace(/```[\s\S]*?```/g, "");
  const mentioned = new Set(content.match(/\b[A-Z][A-Za-z0-9]*\b/g) ?? []);
  const mentionedInProse = new Set(prose.match(/\b[A-Z][A-Za-z0-9]*\b/g) ?? []);
  const claimed = new Set<string>();

  for (const componentImport of getComponentImports(content)) {
    if (isPackageImport(componentImport.source, packageNames)) {
      claimed.add(componentImport.importedName);
    }
  }

  for (const match of prose.matchAll(/`<?([A-Z][A-Za-z0-9]*)(?:\s*\/?>)?`/g)) {
    // Acronyms and constants (`URL`, `TODO`) are code spans too, but never components.
    if (COMPONENT_NAME.test(match[1]) && /[a-z]/.test(match[1]) && !isNonComponentName(match[1])) {
      claimed.add(match[1]);
    }
  }

  return { mentioned, mentionedInProse, claimed };
}

/** Names that look like components but belong to the platform, the toolchain, or the reader's own app. */
export function isNonComponentName(name: string): boolean {
  return COMMON_NON_COMPONENT_WORDS.has(name) || PLATFORM_NAMES.has(name) || PLACEHOLDER_NAME.test(name);
}

export function getPackageImportNames(files: TextFile[]): string[] {
  const publicPackage = getPublicPackage(files);
  const names = new Set<string>();

  if (publicPackage?.name) {
    names.add(publicPackage.name);
  }

  for (const file of files.filter((candidate) => candidate.relativePath.endsWith("package.json"))) {
    try {
      const packageJson = JSON.parse(file.content) as unknown;
      if (isRecord(packageJson) && typeof packageJson.name === "string") {
        names.add(packageJson.name);
      }
    } catch {
      // Broken package.json is handled by other checks; it simply cannot help classify examples here.
    }
  }

  return Array.from(names).sort();
}

export function importsSystemComponent(code: string, components: Set<string>, packageNames: string[]): boolean {
  for (const match of code.matchAll(/\bimport\s+(?<clause>[^;]+?)\s+from\s+["'](?<source>[^"']+)["']/g)) {
    const source = match.groups?.source ?? "";
    const clause = match.groups?.clause ?? "";
    if (!isPackageImport(source, packageNames)) {
      continue;
    }

    const namedMatch = clause.match(/\{([^}]+)\}/);
    if (namedMatch) {
      for (const specifier of namedMatch[1].split(",")) {
        const importedName = specifier.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]?.trim();
        if (importedName && components.has(importedName)) {
          return true;
        }
      }
    }

    const defaultMatch = clause.match(/^([A-Z][A-Za-z0-9]*)\b/);
    if (defaultMatch && components.has(defaultMatch[1])) {
      return true;
    }
  }

  return false;
}

export function declaresSystemComponent(code: string, components: Set<string>): boolean {
  for (const component of components) {
    const declaration = new RegExp(
      `\\b(?:export\\s+)?(?:function|class)\\s+${component}\\b|\\b(?:export\\s+)?(?:const|let|var)\\s+${component}\\s*(?::|=)`,
    );
    if (declaration.test(code)) {
      return true;
    }
  }

  return false;
}

/** App wiring that renders something it imports is composing, not rebuilding, whatever markup surrounds it. */
export function rendersImportedComponent(code: string): boolean {
  const rendered = getRenderedComponentNames(code);
  return getComponentImports(code).some((componentImport) => rendered.has(componentImport.localName));
}

export function isRebuildStyleExample(code: string, components: Set<string>): boolean {
  if (declaresSystemComponent(code, components)) {
    return true;
  }

  // A template for authoring a new component (`export const ComponentName = …`) rebuilds nothing.
  if (/\b(?:function|class|const|let|var)\s+ComponentName\b/.test(code)) {
    return false;
  }

  return (
    /\b(?:export\s+)?(?:function|class)\s+[A-Z][A-Za-z0-9]*\b/.test(code) ||
    /\b(?:export\s+)?(?:const|let|var)\s+[A-Z][A-Za-z0-9]*\s*(?::|=)/.test(code) ||
    /<[a-z][a-z0-9-]*(?:\s|>|\/)/.test(code) ||
    /\bclassName\s*=/.test(code)
  );
}

export function detectMcpCarriers(files: TextFile[]): string[] {
  const detections = new Set<string>();

  for (const file of files) {
    const normalizedPath = file.relativePath.replace(/\\/g, "/");
    const basename = normalizedPath.split("/").at(-1) ?? normalizedPath;

    if (/^(?:mcp|\.mcp)\.json$/i.test(basename) || /(^|\/)\.cursor\/mcp\.json$/i.test(normalizedPath)) {
      detections.add(normalizedPath);
    }

    if (!normalizedPath.endsWith("package.json") && extname(normalizedPath) !== ".json") {
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(file.content);
    } catch {
      continue;
    }

    if (!isRecord(parsed)) {
      continue;
    }

    if (hasMcpServersConfig(parsed)) {
      detections.add(`${normalizedPath} mcpServers`);
    }

    if (normalizedPath.endsWith("package.json")) {
      for (const packageName of packageDependencyNames(parsed)) {
        if (isMcpPackageName(packageName)) {
          detections.add(`${normalizedPath} dependency ${packageName}`);
        }
      }

    }
  }

  return Array.from(detections).sort();
}

function extractCodeFences(file: TextFile): MetadataCodeExample[] {
  const examples: MetadataCodeExample[] = [];
  let index = 1;

  for (const match of file.content.matchAll(/```([^\n`]*)\n([\s\S]*?)```/g)) {
    const language = match[1].trim().split(/[\s{:]/)[0].toLowerCase();
    if (COMPONENT_CODE_LANGUAGES.has(language)) {
      examples.push({
        file,
        index,
        content: match[2],
      });
    }
    index += 1;
  }

  return examples;
}

function isPackageImport(source: string, packageNames: string[]): boolean {
  if (source.startsWith(".")) {
    return false;
  }

  return packageNames.some((packageName) => source === packageName || source.startsWith(`${packageName}/`));
}

function hasMcpServersConfig(value: unknown): boolean {
  let found = false;
  walkJson(value, (node) => {
    if (isRecord(node) && isRecord(node.mcpServers)) {
      found = true;
    }

    // Records only: array items never carry an mcpServers config.
    return !found && isRecord(node);
  });

  return found;
}

function packageDependencyNames(packageJson: Record<string, unknown>): string[] {
  return ["dependencies", "devDependencies", "peerDependencies", "optionalDependencies"].flatMap((field) => {
    const dependencies = packageJson[field];
    return isRecord(dependencies) ? Object.keys(dependencies) : [];
  });
}

function isMcpPackageName(packageName: string): boolean {
  return packageName === "@modelcontextprotocol/sdk" || /(^|[-/@])mcp($|[-/])|modelcontextprotocol/i.test(packageName);
}

function byRelativePath(left: TextFile, right: TextFile): number {
  return left.relativePath.localeCompare(right.relativePath);
}

export function resolveLlmsLocalReference(llmsFile: TextFile, href: string): string {
  const withoutHash = href.split("#")[0] ?? href;
  const withoutQuery = withoutHash.split("?")[0] ?? withoutHash;
  const baseDir = dirname(llmsFile.relativePath);
  return normalize(baseDir === "." ? withoutQuery : join(baseDir, withoutQuery)).replace(/\\/g, "/").replace(/^\.\//, "");
}
