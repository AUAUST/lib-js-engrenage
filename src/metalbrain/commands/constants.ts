import { freeze } from "@auaust/toolkit/object";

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
