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

/**
 * What a first thoroughness warning allows, as the dispatched agents'
 * instructions state it.
 */
export const finishRule = "List what remains of the work you have begun. When all of it, check failures your changes caused included, is decided and fits before a second warning, finish that list only, stopping at work off it or a fix its check rejects twice.";

/**
 * How an agent stops on a thoroughness warning, as the dispatched agents'
 * instructions state it.
 */
export const stopRule = "To stop, bring your changes to a first coherent step, then open your report with `Thoroughness stop: remainder` when all that remains is briefed work left unread or continues an outcome your changes deliver or have begun, a design without code beginning none, otherwise with `Thoroughness stop: split`; then give the changes settled, each half-done one with its files and failing checks, what remains as whole outcomes and, apart, the briefed work left unread.";
