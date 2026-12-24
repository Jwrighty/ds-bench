import { isRecord, walkJson, type TextFile } from "../file-system.ts";
import type { GuidanceSection } from "../guidance-support.ts";
import { MANIFEST_NAME_FIELDS } from "../manifest-carriers.ts";
import type { AuditCheck, AuditContext, CheckResult } from "../types.ts";
import { formatNames, hasCommentDescription, naResult, roundRatio } from "./support.ts";

export const docsPropDescriptionsCheck: AuditCheck = {
  id: "docs.prop-descriptions",
  category: "docs",
  severity: "warning",
  signal: "prop documentation",
  carriers: ["JSDoc/TSDoc", "manifest prop docs", "Markdown prop tables"],
  measure: "% own public props that carry a description, across exported components whose props resolve",
  fix: "Add TSDoc descriptions to public props, starting with the most-used components.",
  naBehavior: "N/A when no component's props type can be resolved from source or metadata (uncovered); otherwise undocumented public props are a scored docs gap.",
  naReason: "uncovered",
  receipt:
    "Prop descriptions are the contract an agent reads before choosing a value; missing props content was the leading failure in DS ARC's agent runs against design-system docs.",
  run(context: AuditContext): CheckResult {
    if (context.componentProps.length === 0) {
      return {
        outcome: "fail",
        score: 0,
        measure: {
          kind: "ratio",
          value: 0,
          detail: "0/0 exported components have documented public props; missing: no exports found",
        },
        evidence: [],
      };
    }

    const manifestProps = getManifestProps(context.files, new Set(context.components));
    const tableProps = getMarkdownTableProps(context.guidanceSections);
    const measured = context.componentProps.flatMap(({ component, props }) => {
      const manifest = manifestProps.get(component);
      const names = (props?.map((prop) => prop.name) ?? Array.from(manifest?.keys() ?? [])).filter((name) => !PLATFORM_PROP.test(name));
      const commented = new Set(props?.filter((prop) => hasCommentDescription(prop.leadingComment)).map((prop) => prop.name));
      const undescribed = names.filter((name) => !commented.has(name) && !manifest?.get(name) && !tableProps.get(component)?.has(name));
      return names.length > 0 ? [{ component, propCount: names.length, undescribed }] : [];
    });
    const unmeasuredCount = context.componentProps.length - measured.length;

    if (measured.length === 0) {
      return naResult(
        "ratio",
        `None of ${unmeasuredCount} exported components declare own props the audit could resolve; prop descriptions were not measured.`,
      );
    }

    const missing = measured.filter(({ undescribed }) => undescribed.length > 0);
    const propCount = measured.reduce((sum, component) => sum + component.propCount, 0);
    const describedCount = propCount - missing.reduce((sum, { undescribed }) => sum + undescribed.length, 0);
    const ratio = describedCount / propCount;
    const unmeasuredNote = unmeasuredCount > 0 ? ` (${unmeasuredCount} more had no own props the audit could resolve and were not scored)` : "";

    return {
      outcome: missing.length === 0 ? "pass" : "fail",
      score: ratio,
      measure: {
        kind: "ratio",
        value: roundRatio(ratio),
        detail: `${describedCount}/${propCount} own props are described across ${measured.length} exported components${unmeasuredNote}; missing: ${formatNames(missing.map(({ component }) => component))}`,
      },
      evidence: missing.map(({ component, undescribed }) => `${component}: ${formatNames(undescribed)}`).slice(0, 20),
    };
  },
};

/** Props every React component shares. Their meaning comes from the platform, not from the design system. */
const PLATFORM_PROP = /^(?:children|className|style|id|key|ref|(?:aria|data)-.+)$/;

/** Props given a non-empty description in a Markdown table within a section about the component. */
function getMarkdownTableProps(sections: GuidanceSection[]): Map<string, Set<string>> {
  const byComponent = new Map<string, Set<string>>();

  for (const { subject, content } of sections) {
    if (!subject || !content.includes("|")) {
      continue;
    }

    let nameColumn = -1;
    let descriptionColumn = -1;
    for (const line of content.split(/\r?\n/)) {
      // Escaped pipes separate union members inside one cell (`"small" \\| "large"`).
      const cells = line.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((cell) => cell.replace(/[`*~]/g, "").trim());
      if (cells.length < 2) {
        nameColumn = -1;
        continue;
      }
      if (nameColumn < 0) {
        nameColumn = cells.findIndex((cell) => /^(?:props?|property|name|attribute)$/i.test(cell));
        descriptionColumn = cells.findIndex((cell) => /^description$/i.test(cell));
        continue;
      }
      if (descriptionColumn >= 0 && /[A-Za-z]/.test(cells[descriptionColumn] ?? "")) {
        const described = byComponent.get(subject) ?? new Set<string>();
        for (const name of (cells[nameColumn] ?? "").match(/[A-Za-z_$][\w$-]*/g) ?? []) {
          described.add(name);
        }
        byComponent.set(subject, described);
      }
    }
  }

  return byComponent;
}

/** Props listed per component in structured metadata, and whether each carries a description. */
function getManifestProps(files: TextFile[], components: Set<string>): Map<string, Map<string, boolean>> {
  const byComponent = new Map<string, Map<string, boolean>>();

  for (const file of files) {
    if (!file.relativePath.endsWith(".json") || !/"(?:props|properties)"/.test(file.content)) {
      continue;
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(file.content);
    } catch {
      continue;
    }

    walkJson(parsed, (node) => {
      if (isRecord(node)) {
        for (const field of MANIFEST_NAME_FIELDS) {
          const component = node[field];
          if (typeof component === "string" && components.has(component)) {
            const props = byComponent.get(component) ?? new Map<string, boolean>();
            collectProps(node.props, props);
            collectProps(node.properties, props);
            // Metadata that never describes a prop is an inventory, not a documentation carrier.
            if (Array.from(props.values()).some(Boolean)) {
              byComponent.set(component, props);
            }
          }
        }
      }

      return true;
    });
  }

  return byComponent;
}

function collectProps(value: unknown, props: Map<string, boolean>): void {
  const entries: Array<[unknown, unknown]> = Array.isArray(value)
    ? value.filter(isRecord).map((item) => [item.name, item.description])
    : isRecord(value)
      ? Object.entries(value).map(([name, prop]) => [name, isRecord(prop) ? prop.description : prop])
      : [];

  for (const [name, description] of entries) {
    if (typeof name === "string") {
      props.set(name, props.get(name) === true || (typeof description === "string" && description.trim().length > 0));
    }
  }
}
