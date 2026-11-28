import type { subagentCacheTtls } from "#metalbrain/runtimes/constants";

/**
 * Prompt cache lifetime a subagent's calls write at.
 */
export type SubagentCacheTtl = (typeof subagentCacheTtls)[number];
