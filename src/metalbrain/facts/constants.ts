import { freeze } from "@auaust/toolkit/object";

/**
 * Kinds of agent-written text with a word cap.
 */
export const wordCapKinds = freeze([
  "compass",
  "context",
  "doneWhen",
  "comment",
  "backlogEntry",
  "logEntry",
] as const);

/**
 * Ways a word cap overrun is reported.
 */
export const wordCapModes = freeze(["warn", "deny"] as const);

/**
 * Word cap mode when the config sets none.
 */
export const defaultWordCapMode = "warn" as const;

/**
 * Word cap of each kind of agent-written text when the config sets none.
 */
export const defaultWordCaps = freeze({
  compass: 110,
  context: 120,
  doneWhen: 110,
  comment: 150,
  backlogEntry: 100,
  logEntry: 60,
} as const);

/**
 * Characters of a shell command's output past which agents are asked to bound
 * it, when the config sets no limit.
 */
export const defaultOutputLimit = 10_000;
