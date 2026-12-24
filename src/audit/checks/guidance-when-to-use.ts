import { wordsIn } from "../evidence-index.ts";
import type { GuidanceSection } from "../guidance-support.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, roundRatio } from "./support.ts";

export const guidanceWhenToUseCheck: AuditCheck = {
  id: "guidance.when-to-use",
  category: "guidance",
  severity: "warning",
  signal: "selection guidance",
  carriers: ["meta files", "manifest fields", "docs sections", "JSDoc"],
  measure: "% components with when-to-use / when-not content in a section, record, or comment about that component",
  fix: "Add when-to-use/when-not sections to component docs.",
  naBehavior: "Never N/A; missing guidance is a scored selection gap.",
  receipt: "Agents must choose components, not just call them (Atlassian recreation finding).",
  run(context: AuditContext): CheckResult {
    const components = context.components;

    if (components.length === 0) {
      return {
        outcome: "fail",
        score: 0,
        measure: {
          kind: "ratio",
          value: 0,
          detail: "0/0 exported components include when-to-use guidance; missing: no exports found",
        },
        evidence: [],
      };
    }

    const componentNames = new Set(components);
    const covered = new Set([
      ...context.guidanceSections.flatMap((section) => componentsGuidedBy(section, componentNames)),
      ...context.exportedComponentSymbols.filter((symbol) => WHEN_TO_USE.test(symbol.leadingComment)).map((symbol) => symbol.name),
    ]);

    // `CardHeader` is chosen by choosing `Card`: parts declared in the parent's file share its guidance.
    for (const symbol of context.exportedComponentSymbols) {
      const parent = context.exportedComponentSymbols.find(
        (candidate) =>
          covered.has(candidate.name) &&
          candidate.relativePath === symbol.relativePath &&
          symbol.name.startsWith(candidate.name) &&
          /^[A-Z]/.test(symbol.name.slice(candidate.name.length)),
      );
      if (parent) {
        covered.add(symbol.name);
      }
    }

    const missing = components.filter((component) => !covered.has(component));
    const ratio = covered.size / components.length;

    return {
      outcome: missing.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${covered.size}/${components.length} exported components include when-to-use guidance; missing: ${formatNames(missing)}`,
      },
      evidence: missing.slice(0, 20),
    };
  },
};

const WHEN_TO_USE = /\bwhen[-_\s]*(?:not[-_\s]*)?to[-_\s]*use\b|\b(?:use|avoid)[-_\s]*when\b|\busage[-_\s]*guidance\b/i;

/**
 * The components a section gives selection guidance for: its subject, plus any component it
 * names as code. Sharing a file with the phrase is not enough — a changelog or a style guide
 * mentions every component and says nothing about choosing between them.
 */
function componentsGuidedBy(section: GuidanceSection, components: Set<string>): string[] {
  if (!WHEN_TO_USE.test(section.content)) {
    return [];
  }

  const codeSpans = Array.from(section.content.matchAll(/`([^`\n]+)`|<([A-Z][A-Za-z0-9]*)/g), (match) => match[1] ?? match[2] ?? "");
  return [...(section.subject ? [section.subject] : []), ...wordsIn(codeSpans.join(" "), components)];
}
