import type { Directory } from "#types";

export const callsExtension = ".calls.jsonl";

export const startsDirectory = "starts";

export const contextEvents: readonly string[] = [
  "PreToolUse",
  "PostToolUse",
  "SubagentStart",
];

/**
 * Model Claude Code names on messages it writes itself, which no model priced.
 */
export const syntheticModel = "<synthetic>";

// @debt restates the directory `#metalbrain/instructions/constants` owns, as importing it would load `@auaust/toolkit` into the hook
export const reportsDirectory = ".ai/reports/" satisfies Directory;
