import type { subagentCacheTtls } from "#metalbrain/claude/constants";

/**
 * Prompt cache lifetime a subagent's calls write at.
 */
export type SubagentCacheTtl = (typeof subagentCacheTtls)[number];
