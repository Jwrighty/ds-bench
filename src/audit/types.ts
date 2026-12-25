import type { AuditContext } from "./audit-context.ts";

export type { AuditContext };

export type CategoryId =
  | "docs"
  | "api"
  | "guidance"
  | "tokens"
  | "deprecation"
  | "agent";

export type Severity = "critical" | "warning" | "info";
export type Outcome = "pass" | "fail" | "na";
export type Confidence = "high" | "medium" | "low";
export type NaReason = "clean" | "uncovered";

export type Measure = {
  kind: "ratio" | "count";
  value: number;
  detail: string;
};

export type AuditFinding = {
  checkId: string;
  category: CategoryId;
  severity: Severity;
  outcome: Outcome;
  naReason?: NaReason;
  measure: Measure;
  evidence: string[];
  fix: string;
  receipt: string;
};

export type AuditReport = {
  rubricVersion: string;
  toolVersion: string;
  scoredCheckCount: number;
  registryFingerprint: string;
  target: {
    name: string;
    path: string;
    detectedCarriers: string[];
    /** Public package whose exports were audited, or null when none was found. */
    package: string | null;
    /** Exported components found. Zero means the composite says nothing about the system. */
    componentCount: number;
    /** True when the target sits inside a larger repository, so repository-level files were not read. */
    isSubdirectory: boolean;
  };
  weights: {
    source: "default" | "custom";
    values: Record<CategoryId, number>;
  };
  composite: number;
  applicability: {
    applicable: number;
    total: number;
    confidence: Confidence;
  };
  categories: Array<{
    id: CategoryId;
    score: number | null;
    applicable: number;
    total: number;
    weightRedistributed: boolean;
  }>;
  findings: AuditFinding[];
};

export type AuditConfig = {
  /** Name of the package to audit when a repository publishes several. */
  package?: string;
  exclude?: string[];
  weights?: Partial<Record<CategoryId, number>>;
};

export type CheckMetadata = {
  id: string;
  category: CategoryId;
  severity: Severity;
  scored?: boolean;
  signal: string;
  carriers: string[];
  measure: string;
  fix: string;
  naBehavior: string;
  naReason?: NaReason;
  receipt: string;
};

export type CheckResult = {
  outcome: Outcome;
  naReason?: NaReason;
  score: number | null;
  measure: Measure;
  evidence: string[];
};

export type AuditCheck = CheckMetadata & {
  run(context: AuditContext): Promise<CheckResult> | CheckResult;
};
