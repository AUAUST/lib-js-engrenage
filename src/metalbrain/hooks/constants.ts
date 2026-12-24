import type { Directory, File } from "#types";

/**
 * Model facts, from the root of the package shipping the hooks.
 */
export const modelFactsFile = "data/metalbrain/models.json" satisfies File;

/**
 * Where hooks keep each session's agent stats, one directory per session.
 */
export const statsDirectory = ".ai/stats" satisfies Directory;

/**
 * Agent ID and role standing for the main session, which has neither.
 */
export const mainAgent = "main";

/**
 * Thoroughness limits, from the root of the package shipping the hooks.
 */
export const thoroughnessLimitsFile = "data/metalbrain/thoroughness.json" satisfies File;

// @debt restates the level names `data/metalbrain/thoroughness.json` › `levels` owns, so a level added there alone is dropped by `parseThoroughnessLimits`
/**
 * Levels a `Thoroughness:` line may name.
 */
export const thoroughnessLevels = ["scoped", "standard"] as const;

/**
 * Suffix of the file holding a subagent's thoroughness state, after its ID.
 */
export const thoroughnessExtension = ".thoroughness.json";
