import { hasTypeScriptTypes } from "../component-props.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, naResult, roundRatio } from "./support.ts";

type UnsoundProp = {
  component: string;
  prop: string;
  type: "any" | "unknown";
};

export const apiPropTypeSoundnessCheck: AuditCheck = {
  id: "api.prop-type-soundness",
  category: "api",
  severity: "warning",
  signal: "type precision",
  carriers: ["TS types"],
  measure: "any/unknown rate on exported component props",
  fix: "Replace any/unknown props with precise public prop types.",
  naBehavior:
    "N/A when the system ships no TypeScript types (api.types-resolve carries the importability failure) or no component props resolve from source (uncovered).",
  naReason: "uncovered",
  receipt: "Hallucinated-prop detection depends on sound public prop types.",
  run(context: AuditContext): CheckResult {
    const files = context.files;
    if (!hasTypeScriptTypes(files)) {
      return naResult("ratio", "No TypeScript types found; api.types-resolve carries the importability failure.");
    }

    const props = context.componentProps.flatMap(({ component, props: ownProps }) => (ownProps ?? []).map((prop) => ({ component, prop })));
    if (props.length === 0) {
      return naResult("ratio", "No exported component props could be resolved from source; type precision was not measured.");
    }

    const unsound = props.flatMap(({ component, prop }) => {
      const type = unsoundType(prop.type);
      return type ? [{ component, prop: prop.name, type }] : [];
    });
    const total = props.length;
    const ratio = unsound.length / total;

    return {
      outcome: unsound.length === 0 ? "pass" : "fail",
      score: 1 - ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${unsound.length}/${total} exported component props use any/unknown; offenders: ${formatNames(unsound.map(formatUnsoundProp))}`,
      },
      evidence: unsound.map(formatUnsoundProp).slice(0, 20),
    };
  },
};

function unsoundType(declaredType: string): UnsoundProp["type"] | null {
  // `"any" | "all"` is a precise string union, not the `any` type.
  const type = declaredType.replace(/"[^"]*"|'[^']*'/g, "");
  if (/\bany\b/.test(type)) {
    return "any";
  }

  if (/\bunknown\b/.test(type)) {
    return "unknown";
  }

  return null;
}

function formatUnsoundProp(prop: UnsoundProp): string {
  return `${prop.component}.${prop.prop} (${prop.type})`;
}
