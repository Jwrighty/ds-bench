const AGENT_CONTEXT_FILE_PATTERN = /(^|\/)(?:AGENTS\.md|CLAUDE\.md|SKILL\.md|\.cursorrules)$/;
const DESIGN_FILE_PATTERN = /(^|\/)DESIGN\.md$/;
// Agent tooling for people working *on* the repository (`.agents/skills/release`), not with the system.
const CONTRIBUTOR_TOOLING_PATTERN = /(^|\/)\.(?:agents|claude|codex|cursor|github)\//;
export const LLMS_TXT_FILE_PATTERN = /(^|\/)llms\.txt$/i;

export function isAgentMetadataFile(relativePath: string): boolean {
  return isAgentContextFile(relativePath) || DESIGN_FILE_PATTERN.test(relativePath);
}

export function isAgentContextFile(relativePath: string): boolean {
  return AGENT_CONTEXT_FILE_PATTERN.test(relativePath) && !CONTRIBUTOR_TOOLING_PATTERN.test(relativePath);
}

export function isLlmsTxtFile(relativePath: string): boolean {
  return LLMS_TXT_FILE_PATTERN.test(relativePath);
}
