import { isExampleCarrier } from "../example-carriers.ts";
import { isRecord, walkJson, type TextFile } from "../file-system.ts";
import { recordNamesExport, type Manifest } from "../manifest-carriers.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, naResult, roundRatio } from "./support.ts";

export const deprecationManifestExclusionCheck: AuditCheck = {
  id: "deprecation.manifest-exclusion",
  category: "deprecation",
  severity: "warning",
  signal: "metadata-level deprecation",
  carriers: ["Storybook !manifest tag", "manifest deprecated fields"],
  measure: "% deprecated components excluded from or tagged in manifest",
  fix: "Tag deprecated entries in the manifest or exclude them from generated agent metadata.",
  naBehavior:
    "N/A when zero deprecated exports exist (clean), or no manifest exists and agent.manifest-coverage carries the manifest gap (uncovered).",
  naReason: "clean",
  receipt: "Manifest-level deprecation signalling keeps deprecated components out of agent-first metadata paths.",
  run(context: AuditContext): CheckResult {
    const files = context.files;
    const deprecatedComponents = context.exportedComponentSymbols.filter((symbol) => context.knownDeprecated.has(symbol.name));

    if (deprecatedComponents.length === 0) {
      return naResult("ratio", "0 deprecated components found; manifest deprecation signalling is not applicable.", "clean");
    }

    const manifests = context.manifests;
    // Only stories that opt out of the manifest can exclude a component, so narrow to them once.
    const optOutStories = files.filter((file) => isExampleCarrier(file.relativePath) && /["']!manifest["']/.test(file.content));
    const hasStorybookExclusion = deprecatedComponents.some((component) => hasStorybookManifestExclusion(optOutStories, component.name));
    if (manifests.length === 0 && !hasStorybookExclusion) {
      return naResult(
        "ratio",
        "No manifest found; manifest deprecation signalling is not applicable because agent.manifest-coverage carries the gap.",
        "uncovered",
      );
    }

    const missing = deprecatedComponents.filter((component) => !isExcludedOrTagged(optOutStories, manifests, component.name));
    const compliantCount = deprecatedComponents.length - missing.length;
    const ratio = compliantCount / deprecatedComponents.length;

    return {
      outcome: missing.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${compliantCount}/${deprecatedComponents.length} deprecated components are excluded from or tagged in a manifest; missing: ${formatNames(
          missing.map((component) => component.name),
        )}`,
      },
      evidence: missing.map((component) => component.name).slice(0, 20),
    };
  },
};

function isExcludedOrTagged(optOutStories: TextFile[], manifests: Manifest[], componentName: string): boolean {
  if (hasStorybookManifestExclusion(optOutStories, componentName)) {
    return true;
  }

  const records = manifests.flatMap((manifest) => findManifestRecordsNaming(manifest, componentName));
  if (records.length === 0) {
    return true;
  }

  return records.some(recordMarksDeprecatedOrExcluded);
}

function findManifestRecordsNaming(manifest: Manifest, componentName: string): Array<Record<string, unknown>> {
  const records: Array<Record<string, unknown>> = [];
  walkJson(manifest.value, (node) => {
    if (isRecord(node) && recordNamesExport(node, componentName)) {
      records.push(node);
    }

    return true;
  });
  return records;
}

function recordMarksDeprecatedOrExcluded(record: Record<string, unknown>): boolean {
  if (record.deprecated === true || record.status === "deprecated" || record.manifest === false) {
    return true;
  }

  if (Array.isArray(record.tags)) {
    return record.tags.some((tag) => tag === "deprecated" || tag === "!manifest");
  }

  return false;
}

function hasStorybookManifestExclusion(optOutStories: TextFile[], componentName: string): boolean {
  return optOutStories.some((file) => new RegExp(`\\b${componentName}\\b`).test(file.content));
}
