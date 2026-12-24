import { freeze } from "@auaust/toolkit/object";

import type { AgentTokens } from "#metalbrain/runtimes/types";
import type { File } from "#types";

/**
 * Metalbrain's binary name in `node_modules/.bin`.
 */
export const metalbrainProgram = "metalbrain";

/**
 * Metalbrain's executable in the repository developing it, which hooks run there.
 */
export const metalbrainProgramSource = `bin/${metalbrainProgram}/executable.ts` satisfies File;

/**
 * Reasoning efforts an agent definition may request, lowest first.
 */
export const efforts = ["low", "medium", "high", "xhigh", "max"] as const;

/**
 * Cost of each token kind in units, relative to one input token.
 */
export const tokenWeights = {
  input: 1,
  cacheRead: 0.1,
  cacheWrite5m: 1.25,
  cacheWrite1h: 2,
  output: 5,
} as const satisfies Record<keyof AgentTokens, number>;

/**
 * Suffix of an agent run's stats file after the agent ID, by whether
 * the run ended.
 */
export const agentRunExtensions = {
  recorded: ".json",
  running: ".running",
} as const;

/**
 * Openings marking a subagent report as a stop, by the outcome each records, the
 * first one matching deciding.
 */
export const reportMarkers = [
  { outcome: "thoroughness-remainder", marker: "Thoroughness stop: remainder" },
  { outcome: "thoroughness-split", marker: "Thoroughness stop: split" },
  { outcome: "thoroughness", marker: "Thoroughness stop:" },
  { outcome: "scope", marker: "Scope stop:" },
  { outcome: "linked", marker: "Linked defect:" },
  { outcome: "blocked", marker: "Blocked:" },
] as const;

/**
 * How an agent run can end, `unreported` when it sent no report and `thoroughness`
 * when its thoroughness stop names neither form.
 */
export const agentOutcomes = [
  "completion",
  "thoroughness-remainder",
  "thoroughness-split",
  "thoroughness",
  "scope",
  "linked",
  "blocked",
  "unreported",
] as const;

/**
 * Model recorded for a run or call whose transcript names none, and for the usage
 * of a run file recorded before models were told apart.
 */
export const unknownModel = "unknown";

/**
 * Price tier named for a call no model fact prices, and for runs recorded
 * before tiers.
 */
export const standardTier = "standard";

/**
 * The program metalbrain hooks run.
 */
export const metalbrainHook = {
  name: metalbrainProgram,
  source: metalbrainProgramSource,
} as const;

/**
 * Programs metalbrain's own shell traps are on, each the word calling
 * for its trap.
 */
export const trappedPrograms = [
  "kill",
  "killall",
  "metalbrain",
  "npm",
  "npx",
  "pkill",
  "sed",
  "timeout",
] as const;

/**
 * Opening of the words zsh expands as a command path, a shell trap
 * wherever they stand.
 */
export const commandPathPrefix = "=";

/**
 * Entry file of a skill's directory.
 */
export const skillFileName = "SKILL.md" satisfies File;

/**
 * Frontmatter of a skill for runtimes without their own keys.
 */
export const skillFrontmatterKeys = ["name", "description"] as const;

/**
 * How `agents stats` attributes commits to runs, stated beside its
 * progress figures.
 */
export const agentProgressNote = "Progress: each issue a local commit closes (`Closes`) or advances (`Towards`) goes to the latest run briefed on it that started before the commit's author date, a commit its dispatcher made after it included; a stalled run passed its first thoroughness warning with none.";

// @debt observed from pnpm 12 runs, not from a documented list of what pnpm sets for the binaries it runs
/**
 * What pnpm adds to the environment of a binary it runs: variable prefixes,
 * variable names, and the path segments of its `PATH` entries.
 */
export const pnpmRunVariables = freeze({
  prefixes: ["npm_", "pnpm_"],
  names: ["INIT_CWD", "PNPM_PACKAGE_NAME", "PNPM_SCRIPT_SRC_DIR"],
  binaries: ["node_modules", ".bin"],
} as const);
