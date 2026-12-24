import { hasDeprecatedTag } from "../deprecation-evidence.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, naResult, roundRatio } from "./support.ts";

export const deprecationMarkedCheck: AuditCheck = {
  id: "deprecation.marked",
  category: "deprecation",
  severity: "critical",
  signal: "deprecation marks",
  carriers: ["JSDoc @deprecated"],
  measure:
    "% known-deprecated exports carrying the mark (known-deprecated = docs/changelog/manifest cross-reference where available, plus name-pattern inference: Legacy*/Deprecated*/Old* prefixes and suffixes)",
  fix: "Add @deprecated to legacy exports.",
  naBehavior: "N/A when zero known-deprecated exports detected (clean).",
  naReason: "clean",
  receipt: "Deprecated patterns dominate training data unless current source clearly marks them as deprecated.",
  run(context: AuditContext): CheckResult {
    const exports = context.exportedSymbols;
    const knownDeprecated = exports.filter((symbol) => context.knownDeprecated.has(symbol.name));

    if (knownDeprecated.length === 0) {
      return naResult("ratio", "0 known-deprecated exports found; deprecation marks are not applicable.");
    }

    const unmarked = knownDeprecated.filter((symbol) => !hasDeprecatedTag(symbol.leadingComment));
    const markedCount = knownDeprecated.length - unmarked.length;
    const ratio = markedCount / knownDeprecated.length;

    return {
      outcome: unmarked.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${markedCount}/${knownDeprecated.length} known-deprecated exports carry @deprecated; missing: ${formatNames(unmarked.map((symbol) => symbol.name))}`,
      },
      evidence: unmarked.map((symbol) => symbol.name).slice(0, 20),
    };
  },
};
