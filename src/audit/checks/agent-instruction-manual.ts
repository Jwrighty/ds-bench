import {
  declaresSystemComponent,
  getInstructionMetadataFiles,
  getMetadataCodeExamples,
  getPackageImportNames,
  importsSystemComponent,
  isRebuildStyleExample,
  rendersImportedComponent,
} from "../agent-metadata-carriers.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, naResult, roundRatio } from "./support.ts";

export const agentInstructionManualCheck: AuditCheck = {
  id: "agent.instruction-manual",
  category: "agent",
  severity: "critical",
  signal: "instruction-manual vs re-implementation-spec orientation",
  carriers: ["DESIGN.md", "AGENTS.md", "SKILL.md", "example blocks in metadata"],
  measure: "metadata code examples import system components instead of rebuilding them",
  fix: "Rewrite metadata examples to import the design-system components instead of re-implementing them.",
  naBehavior:
    "N/A when no agent metadata files exist, or none contain component code examples; agent.context-file-quality carries the absence (uncovered).",
  naReason: "uncovered",
  receipt: "Rebuilding components the system already ships remains the most persistent agent failure; examples that rebuild them teach it.",
  run(context: AuditContext): CheckResult {
    const files = context.files;
    const metadataFiles = getInstructionMetadataFiles(files);

    if (metadataFiles.length === 0) {
      return naResult("ratio", "0 agent metadata files found; instruction-manual orientation is not applicable.");
    }

    const components = new Set(context.components);
    const packageNames = getPackageImportNames(files);
    const relevantExamples = getMetadataCodeExamples(files)
      .map((example) => ({
        ...example,
        importsSystemComponent: importsSystemComponent(example.content, components, packageNames),
        declaresSystemComponent: declaresSystemComponent(example.content, components),
        isRebuildStyleExample: isRebuildStyleExample(example.content, components) && !rendersImportedComponent(example.content),
      }))
      .filter((example) => example.importsSystemComponent || example.declaresSystemComponent || example.isRebuildStyleExample);
    if (relevantExamples.length === 0) {
      return naResult("ratio", "Agent metadata contains no component code examples; instruction-manual orientation was not measured.");
    }

    const rebuildExamples = relevantExamples.filter(
      (example) => example.declaresSystemComponent || (!example.importsSystemComponent && example.isRebuildStyleExample),
    );
    const importingExamples = relevantExamples.length - rebuildExamples.length;
    const ratio = importingExamples / relevantExamples.length;
    const evidence = rebuildExamples.map((example) => `${example.file.relativePath}#example-${example.index}`);

    return {
      outcome: rebuildExamples.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${importingExamples}/${relevantExamples.length} metadata code examples import system components; rebuild examples: ${formatNames(evidence)}`,
      },
      evidence: evidence.slice(0, 20),
    };
  },
};
