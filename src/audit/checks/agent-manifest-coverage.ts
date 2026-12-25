import { basename } from "node:path";
import { isRecord, type TextFile } from "../file-system.ts";
import { getCoveredNames } from "../manifest-carriers.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, naResult, roundRatio } from "./support.ts";

export const agentManifestCoverageCheck: AuditCheck = {
  id: "agent.manifest-coverage",
  category: "agent",
  severity: "warning",
  signal: "machine-readable component metadata",
  carriers: ["component manifests", "Storybook manifest", "custom-elements.json", "registry.json", "per-component *.docs.json / *.doc.* / *.meta.* files"],
  measure: "manifest covers N/M exported components",
  fix: "Generate or complete the component manifest.",
  naBehavior:
    "N/A when no manifest is checked in but Storybook is configured to generate one at build time, which a source checkout cannot show (uncovered). Otherwise absent or partial manifests are scored as agent metadata gaps.",
  naReason: "uncovered",
  receipt: "Partial manifests force agents to guess the gaps.",
  run(context: AuditContext): CheckResult {
    const files = context.files;
    const components = context.components;

    if (components.length === 0) {
      return {
        outcome: "fail",
        score: 0,
        measure: {
          kind: "ratio",
          value: 0,
          detail: "0/0 exported components are covered by a manifest; missing: no exports found",
        },
        evidence: [],
      };
    }

    const componentNames = new Set(components);
    const covered = new Set(context.manifests.flatMap((manifest) => Array.from(getCoveredNames(manifest, componentNames))));
    if (covered.size === 0 && generatesStorybookManifest(files)) {
      return naResult(
        "ratio",
        "Storybook generates the component manifest at build time and none is checked in; coverage was not inspected. Audit a checkout that commits the generated manifest to score it.",
      );
    }

    const missing = components.filter((component) => !covered.has(component));
    const ratio = covered.size / components.length;

    return {
      outcome: missing.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${covered.size}/${components.length} exported components are covered by a manifest; missing: ${formatNames(missing)}`,
      },
      evidence: missing.slice(0, 20),
    };
  },
};

/** Storybook 11 generates component manifests by default; earlier versions opt in through a feature flag. */
function generatesStorybookManifest(files: TextFile[]): boolean {
  const mainConfigs = files.filter((file) => /(?:^|\/)\.storybook\/main\.[cm]?[jt]s$/.test(file.relativePath));
  if (mainConfigs.length === 0 || mainConfigs.some((file) => /componentsManifest\s*:\s*false/i.test(file.content))) {
    return false;
  }

  return mainConfigs.some((file) => /componentsManifest\s*:\s*true/i.test(file.content)) || files.some(dependsOnStorybook11);
}

function dependsOnStorybook11(file: TextFile): boolean {
  if (basename(file.relativePath) !== "package.json") {
    return false;
  }

  try {
    const packageJson = JSON.parse(file.content) as unknown;
    return (
      isRecord(packageJson) &&
      [packageJson.dependencies, packageJson.devDependencies].some((dependencies) => {
        const range = isRecord(dependencies) ? dependencies.storybook : undefined;
        return typeof range === "string" && Number(/\d+/.exec(range)?.[0] ?? 0) >= 11;
      })
    );
  } catch {
    return false;
  }
}
