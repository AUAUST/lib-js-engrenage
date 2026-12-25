import { freeze } from "@auaust/toolkit/object";

import { claudeRuntime } from "#metalbrain/claude/constants";
import { gitDirectory } from "#metalbrain/git/constants";
import {
  handoffsDirectory,
  reportsDirectory,
} from "#metalbrain/instructions/constants";
import { issueDraftsDirectory } from "#metalbrain/planning/constants";
import type { HookRoots } from "#metalbrain/runtimes";

/**
 * The files metalbrain keeps local to a checkout.
 */
export const ownLocalFiles = freeze([
  issueDraftsDirectory,
  handoffsDirectory,
  reportsDirectory,
] as const);

/**
 * Markers where a hook command, run from any directory, finds the project root.
 */
export const hookRoots: HookRoots = freeze({
  repository: gitDirectory,
  workspace: "pnpm-workspace.yaml",
});

/**
 * Name `@extension` blocks know metalbrain by.
 */
export const metalbrainFeature = "@auaust/metalbrain";

/**
 * Name `@extension` blocks know metalbrain's Claude Code runtime by.
 */
export const claudeFeature = "@auaust/metalbrain/claude";

/**
 * Name `@extension` blocks know planning by, while `github.planning` is on.
 */
export const planningFeature = "@auaust/metalbrain/planning";

/**
 * The names `@extension` blocks know metalbrain's own features by.
 */
export const ownFeatures = freeze([
  metalbrainFeature,
  claudeFeature,
  planningFeature,
] as const);

/**
 * The agents metalbrain has a runtime for, each with its name and the variables
 * its client sets, for a host to read before any project's config.
 */
export const ownAgents = freeze([claudeRuntime] as const);

/**
 * The parts of the agent files metalbrain's sync writes, in the order it does.
 */
export const agentFileParts = freeze([
  "generated-rules",
  "instructions",
  "references",
  "settings",
] as const);

/**
 * The checks metalbrain's sync runs on the agent files, in the order it does.
 */
export const agentFileChecks = freeze([
  "records",
  "table-cells",
  "fragment-files",
  "citations",
  "readings",
  "word-caps",
] as const);

/**
 * What metalbrain's sync reports without failing, in the order it does.
 */
export const agentFileReports = freeze([
  "integration",
  "missing-rules",
  "missing-compass",
] as const);

/**
 * Command installing a default agent rule, given its name.
 */
export const addRuleCommand = "pnpm metalbrain agents rules add";
