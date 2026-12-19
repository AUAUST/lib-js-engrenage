import type { Directory } from "#types";

// @debt restates the package name `#constants` owns, as importing it would load `@auaust/toolkit` into the hook
export const modelFactsSpecifier = "@auaust/engrenage/metalbrain/models.json";

/**
 * Where hooks keep each session's agent stats, one directory per session.
 */
export const statsDirectory = ".ai/stats" satisfies Directory;

/**
 * Agent ID and role standing for the main session, which has neither.
 */
export const mainAgent = "main";

export const callsExtension = ".calls.jsonl";

export const startsDirectory = "starts";

// @debt restates the package name `#constants` owns, as importing it would load `@auaust/toolkit` into the hook
export const thoroughnessLimitsSpecifier = "@auaust/engrenage/metalbrain/thoroughness.json";

// @debt restates the level names `data/metalbrain/thoroughness.json` › `levels` owns, so a level added there alone is dropped by `parseThoroughnessLimits`
/**
 * Levels a `Thoroughness:` line may name.
 */
export const thoroughnessLevels = ["scoped", "standard"] as const;

/**
 * Suffix of the file holding a subagent's thoroughness state, after its ID.
 */
export const thoroughnessExtension = ".thoroughness.json";

export const contextEvents: readonly string[] = [
  "PreToolUse",
  "PostToolUse",
  "SubagentStart",
];

// @debt restates the directory `#metalbrain/instructions/constants` owns, as importing it would load `@auaust/toolkit` into the hook
export const reportsDirectory = ".ai/reports/" satisfies Directory;
