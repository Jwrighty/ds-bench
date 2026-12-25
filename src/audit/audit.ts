import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { existsSync, readFileSync } from "node:fs";
import { CHECK_REGISTRY } from "./checks/registry.ts";
import { selectPublicPackage } from "./component-inventory.ts";
import { createAuditContext } from "./audit-context.ts";
import { detectCarriers, getPackageName, isRecord, listTextFiles } from "./file-system.ts";
import { getCheckRegistryMetadata, RUBRIC_VERSION } from "./rubric.ts";
import { scoreFindings, toReportFinding, type FindingScoreInput } from "./scoring.ts";
import type { AuditConfig, AuditFinding, AuditReport } from "./types.ts";

export async function audit(targetPath: string, config: AuditConfig = {}): Promise<AuditReport> {
  const resolvedTarget = resolve(targetPath);
  const files = listTextFiles(resolvedTarget, { exclude: config.exclude });
  if (config.package) {
    selectPublicPackage(files, config.package);
  }
  const context = createAuditContext(files, resolvedTarget);
  const findingsForScoring: FindingScoreInput[] = [];

  for (const check of CHECK_REGISTRY) {
    const result = await check.run(context);
    const naReason = result.outcome === "na" ? result.naReason ?? check.naReason : undefined;
    if (result.outcome === "na" && !naReason) {
      throw new Error(`${check.id} returned N/A without an N/A reason`);
    }

    findingsForScoring.push({
      checkId: check.id,
      category: check.category,
      severity: check.severity,
      outcome: result.outcome,
      ...(naReason ? { naReason } : {}),
      score: result.score,
      measure: result.measure,
      evidence: result.evidence,
      fix: check.fix,
      receipt: check.receipt,
    });
  }

  const findings = sortFindingsForReport(findingsForScoring.map(toReportFinding));

  return {
    rubricVersion: RUBRIC_VERSION,
    toolVersion: getToolVersion(),
    ...getCheckRegistryMetadata(CHECK_REGISTRY),
    target: {
      name: getPackageName(resolvedTarget),
      path: toPortableTargetPath(resolvedTarget),
      detectedCarriers: detectCarriers(resolvedTarget, files),
      package: context.publicPackage?.name ?? null,
      componentCount: context.components.length,
      isSubdirectory: findRepositoryRoot(resolvedTarget) !== null && findRepositoryRoot(resolvedTarget) !== resolvedTarget,
    },
    ...scoreFindings(CHECK_REGISTRY, findingsForScoring, config),
    findings,
  };
}

/**
 * Reports are versioned artifacts: embed the target as <repo-dir>/<path-within-repo>
 * (or just the directory name outside a git checkout), never an absolute machine path.
 */
function toPortableTargetPath(resolvedTarget: string): string {
  const repositoryRoot = findRepositoryRoot(resolvedTarget);
  return repositoryRoot === null || repositoryRoot === resolvedTarget
    ? basename(resolvedTarget)
    : join(basename(repositoryRoot), relative(repositoryRoot, resolvedTarget));
}

function findRepositoryRoot(startPath: string): string | null {
  let currentPath = startPath;
  while (currentPath !== dirname(currentPath)) {
    if (existsSync(join(currentPath, ".git"))) {
      return currentPath;
    }
    currentPath = dirname(currentPath);
  }
  return null;
}

const SEVERITY_RANK: Record<AuditFinding["severity"], number> = {
  critical: 0,
  warning: 1,
  info: 2,
};

export function sortFindingsForReport(findings: AuditFinding[]): AuditFinding[] {
  return [...findings].sort((left, right) => SEVERITY_RANK[left.severity] - SEVERITY_RANK[right.severity]);
}

function getToolVersion(): string {
  const packageJsonPath = findPackageJson(dirname(fileURLToPath(import.meta.url)));
  if (!packageJsonPath) {
    return "0.0.0";
  }

  const packageJson = JSON.parse(readFileSync(packageJsonPath, "utf8")) as unknown;

  if (isRecord(packageJson) && typeof packageJson.version === "string") {
    return packageJson.version;
  }

  return "0.0.0";
}

function findPackageJson(startPath: string): string | null {
  let currentPath = startPath;

  while (currentPath !== dirname(currentPath)) {
    const candidate = join(currentPath, "package.json");
    if (existsSync(candidate)) {
      const packageJson = JSON.parse(readFileSync(candidate, "utf8")) as unknown;
      if (isRecord(packageJson) && packageJson.name === "ds-bench") {
        return candidate;
      }
    }

    currentPath = dirname(currentPath);
  }

  return null;
}
