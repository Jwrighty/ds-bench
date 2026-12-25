import { getCoveredNames, getDescribedNames, type Manifest } from "../manifest-carriers.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatCarrierCitations, formatNames, hasCommentDescription } from "./support.ts";

export const docsUndocumentedExportsCheck: AuditCheck = {
  id: "docs.undocumented-exports",
  category: "docs",
  severity: "warning",
  signal: "documentation coverage",
  carriers: ["JSDoc/TSDoc", "docs files", "examples", "manifests"],
  measure: "count of exports with no documentation evidence, listed by name",
  fix: "Document or un-export undocumented public exports.",
  naBehavior: "Never N/A; undocumented exports are a scored docs gap.",
  receipt: "Undocumented public exports are trap surface for agents choosing from the design system.",
  run(context: AuditContext): CheckResult {
    const symbols = context.exportedSymbols;
    const names = new Set(symbols.map((symbol) => symbol.name));
    const describedIn = firstManifestByName(context, (manifest) => getDescribedNames(manifest, names));
    const listedIn = firstManifestByName(context, (manifest) => getCoveredNames(manifest, names));
    const resolutions = symbols.map((symbol) => {
      // Documentation evidence is one of: meaningful JSDoc/TSDoc on the export, an importable
      // usage example or dedicated Markdown section/API-table entry, or a described manifest
      // record. `carrierFile` stays null when the export's own JSDoc is the evidence.
      const documentedByComment = hasCommentDescription(symbol.leadingComment);
      const carrierFile = documentedByComment
        ? null
        : (context.evidence.documentedIn.get(symbol.name) ?? describedIn.get(symbol.name) ?? null);
      return {
        symbol,
        documented: documentedByComment || carrierFile !== null,
        carrierFile,
        incidentalFile: context.evidence.mentionedIn.get(symbol.name) ?? listedIn.get(symbol.name) ?? null,
      };
    });
    const undocumented = resolutions.filter((resolution) => !resolution.documented).map((resolution) => resolution.symbol);
    const citations = resolutions
      .filter((resolution) => resolution.carrierFile !== null)
      .map((resolution) => ({ name: resolution.symbol.name, carrierFile: resolution.carrierFile as string }));
    const incidentalCitations = resolutions
      .filter((resolution) => !resolution.documented && resolution.incidentalFile !== null)
      .map((resolution) => ({ name: resolution.symbol.name, carrierFile: resolution.incidentalFile as string }));
    const score = symbols.length === 0 ? 1 : (symbols.length - undocumented.length) / symbols.length;
    const baseDetail = `${undocumented.length} exported ${undocumented.length === 1 ? "symbol has" : "symbols have"} no documentation evidence: ${formatNames(
      undocumented.map((symbol) => symbol.name),
    )}`;
    const details = [baseDetail];
    if (citations.length > 0) {
      details.push(`documentation evidence resolved via file: ${formatCarrierCitations(citations)}`);
    }
    if (incidentalCitations.length > 0) {
      details.push(`incidental mentions ignored: ${formatCarrierCitations(incidentalCitations)}`);
    }

    return {
      outcome: undocumented.length === 0 ? "pass" : "fail",
      score,
      measure: {
        kind: "count",
        value: undocumented.length,
        detail: details.join("; "),
      },
      evidence: undocumented.map((symbol) => symbol.name).slice(0, 20),
    };
  },
};

function firstManifestByName(context: AuditContext, namesIn: (manifest: Manifest) => Set<string>): Map<string, string> {
  const paths = new Map<string, string>();
  for (const manifest of context.manifests) {
    for (const name of namesIn(manifest)) {
      if (!paths.has(name)) {
        paths.set(name, manifest.relativePath);
      }
    }
  }
  return paths;
}
