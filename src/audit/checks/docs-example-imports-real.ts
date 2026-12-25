import { extname } from "node:path";
import {
  getComponentImports,
  getRenderedComponentNames,
  mapFilesByRelativePath,
  resolveLocalSourceFile,
  type ComponentImport,
} from "../component-inventory.ts";
import { EXAMPLE_CARRIER_LABELS, isExampleCarrier } from "../example-carriers.ts";
import type { TextFile } from "../file-system.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, naResult, roundRatio } from "./support.ts";

export const docsExampleImportsRealCheck: AuditCheck = {
  id: "docs.example-imports-real",
  category: "docs",
  severity: "critical",
  signal: "example imports resolve against package exports",
  carriers: EXAMPLE_CARRIER_LABELS,
  measure: "% example imports of the system's own components that resolve against exported components",
  fix: "Correct or delete examples with dead imports.",
  naBehavior: "N/A when no examples exist, or none import the system's own components; docs.usage-examples carries the absence (uncovered).",
  naReason: "uncovered",
  receipt: "Wrong import paths are a documented agent failure mode (Astryx self-checks).",
  run(context: AuditContext): CheckResult {
    const files = context.files;
    const exportedComponents = new Set(context.components);
    const exampleFiles = files.filter((file) => isExampleCarrier(file.relativePath));

    if (exampleFiles.length === 0) {
      return naResult("ratio", "No examples exist; docs.usage-examples carries the absence.");
    }

    const filesByPath = mapFilesByRelativePath(files);
    const otherExports = new Set(context.exportedSymbols.map((symbol) => symbol.name));
    const packageName = context.publicPackage?.name ?? "";
    const unresolved: string[] = [];
    let importCount = 0;

    for (const file of exampleFiles) {
      const rendered = getRenderedComponentNames(file.content);
      for (const componentImport of getComponentImports(file.content)) {
        if (!rendered.has(componentImport.localName)) {
          continue;
        }

        if (exportedComponents.has(componentImport.importedName)) {
          const status = context.classifyImport(componentImport, file.relativePath);
          // The same name from another library is that library's component, not an import of ours.
          if (status !== "foreign") {
            importCount += 1;
          }
          if (status === "broken") {
            unresolved.push(componentImport.importedName);
          }
        } else if (!otherExports.has(componentImport.importedName) && isDeadSystemImport(componentImport, file, packageName, filesByPath)) {
          importCount += 1;
          unresolved.push(componentImport.importedName);
        }
      }
    }

    if (importCount === 0) {
      return naResult("ratio", "No example imports a component from this system; docs.usage-examples carries the absence.");
    }

    const resolvedCount = importCount - unresolved.length;
    const ratio = resolvedCount / importCount;

    return {
      outcome: unresolved.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${resolvedCount}/${importCount} example component imports resolve against exported components; unresolved: ${formatNames(unresolved)}`,
      },
      evidence: Array.from(new Set(unresolved)).slice(0, 20),
    };
  },
};

/**
 * Whether an import that names no exported component is the system's fault. Third-party modules,
 * app-local helpers that exist on disk, and other entry points of the package are not: they are
 * real imports of something this audit does not inventory.
 */
function isDeadSystemImport(
  componentImport: ComponentImport,
  file: TextFile,
  packageName: string,
  filesByPath: Map<string, TextFile>,
): boolean {
  if (componentImport.source === packageName) {
    return true;
  }
  // Assets (`./logo.svg`) are imported as components too, but are not part of the public API.
  if (!componentImport.source.startsWith(".") || !/^(?:|\.[cm]?[jt]sx?)$/.test(extname(componentImport.source))) {
    return false;
  }

  const target = resolveLocalSourceFile(file.relativePath, componentImport.source, filesByPath);
  return target === null || !new RegExp(`\\b${componentImport.importedName}\\b|\\bexport\\s+default\\b|\\bexport\\s+\\*`).test(target.content);
}
