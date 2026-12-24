import { extname } from "node:path";
import { getAgentContextFiles, getComponentReferences, getPackageImportNames, isNonComponentName } from "../agent-metadata-carriers.ts";
import { isExampleCarrier } from "../example-carriers.ts";
import { SOURCE_EXTENSIONS, type TextFile } from "../file-system.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, naResult, roundRatio } from "./support.ts";

export const agentContextFileQualityCheck: AuditCheck = {
  id: "agent.context-file-quality",
  category: "agent",
  severity: "warning",
  signal: "agent context accuracy",
  carriers: ["AGENTS.md", "CLAUDE.md", "SKILL.md", ".cursorrules"],
  measure: "file names exported components, and its component references resolve against real source",
  fix: "Name the system's components in an agent context file (a short index of what to reuse) and correct stale references.",
  naBehavior:
    "N/A only when a shipped skill points at the package without naming components, leaving nothing to verify (uncovered); absence, contributor-only files, and stale references are scored as agent metadata gaps.",
  naReason: "uncovered",
  receipt:
    "A context file indexing the system's components is the largest measured lever on reuse in published design-system agent benchmarks, and agents follow stale instructions over the code beside them.",
  run(context: AuditContext): CheckResult {
    const files = context.files;
    const contextFiles = getAgentContextFiles(files);
    const components = new Set(context.components);

    if (contextFiles.length === 0) {
      return {
        outcome: "fail",
        score: 0,
        measure: {
          kind: "ratio",
          value: 0,
          detail: "0 agent context files found; dead references: no context file",
        },
        evidence: [],
      };
    }

    const packageNames = getPackageImportNames(files);
    const references = contextFiles.map((file) => ({ file, ...getComponentReferences(file.content, packageNames) }));
    const claimed = new Set(references.flatMap((reference) => Array.from(reference.claimed)));
    const live = new Set(references.flatMap(({ mentioned }) => Array.from(mentioned)).filter((name) => components.has(name)));
    const liveReferenceCount = live.size;

    if (liveReferenceCount === 0 && claimed.size === 0) {
      const packageName = context.publicPackage?.name;
      const pointer = contextFiles.find((file) => file.relativePath.endsWith("SKILL.md") && packageName && file.content.includes(packageName));
      if (pointer) {
        return naResult(
          "ratio",
          `${pointer.relativePath} points agents at ${packageName} without naming components, so reference accuracy could not be measured.`,
        );
      }
    }

    if (liveReferenceCount === 0) {
      return {
        outcome: "fail",
        score: 0,
        measure: {
          kind: "ratio",
          value: 0,
          detail: `${contextFiles.length} agent context ${contextFiles.length === 1 ? "file names" : "files name"} no exported component; contributor instructions alone do not tell an agent what to reuse`,
        },
        evidence: contextFiles.map((file) => file.relativePath).slice(0, 20),
      };
    }

    const declared = getDeclaredNames(files);
    // Prose is full of product names, so an unmarked word counts only when it reads as a sibling
    // of a real component (`GhostButton` beside `Button`).
    const siblings = references.flatMap(({ mentionedInProse }) => Array.from(mentionedInProse)).filter((name) => {
      const lastWord = /[a-z0-9]([A-Z][a-z0-9]+)$/.exec(name)?.[1];
      return lastWord !== undefined && components.has(lastWord) && !isNonComponentName(name);
    });
    const deadReferences = Array.from(new Set([...claimed, ...siblings]))
      .filter((reference) => !components.has(reference) && !declared.has(reference))
      .sort();
    const checkedReferenceCount = liveReferenceCount + deadReferences.length;
    const ratio = liveReferenceCount / checkedReferenceCount;

    return {
      outcome: deadReferences.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${liveReferenceCount}/${checkedReferenceCount} agent context component references resolve against exported components; dead references: ${formatNames(deadReferences)}`,
      },
      evidence: deadReferences.slice(0, 20),
    };
  },
};

/** Names the source declares or imports. A reference to one of these is not stale, just not a public component. */
function getDeclaredNames(files: TextFile[]): Set<string> {
  const names = new Set<string>();
  for (const file of files) {
    if (!SOURCE_EXTENSIONS.has(extname(file.relativePath)) || isExampleCarrier(file.relativePath)) {
      continue;
    }
    for (const match of file.content.matchAll(/\b(?:function|class|const|let|var|type|interface|enum|namespace)\s+([A-Z][A-Za-z0-9]*)/g)) {
      names.add(match[1]);
    }
    // Theme and slot registries key components by string (`"MuiButtonBase"`).
    for (const match of file.content.matchAll(/["'`]([A-Z][a-z][A-Za-z0-9]*)["'`]/g)) {
      names.add(match[1]);
    }
    for (const match of file.content.matchAll(/\b(?:import|export)\s+(?:type\s+)?([^;"']+?)\s+from\b/g)) {
      for (const [name] of match[1].matchAll(/\b[A-Z][A-Za-z0-9]*\b/g)) {
        names.add(name);
      }
    }
  }
  return names;
}
