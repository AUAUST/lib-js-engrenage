import type { Directory } from "#types";

export const callsExtension = ".calls.jsonl";

export const startsDirectory = "starts";

export const contextEvents: readonly string[] = [
  "PreToolUse",
  "PostToolUse",
  "SubagentStart",
];

// @debt restates the directory `#metalbrain/instructions/constants` owns, as importing it would load `@auaust/toolkit` into the hook
export const reportsDirectory = ".ai/reports/" satisfies Directory;
