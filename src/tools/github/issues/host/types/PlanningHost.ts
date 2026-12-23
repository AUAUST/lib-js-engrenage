import type { Reporter } from "@auaust/extendo/reports";

import type { WordCaps } from "#metalbrain/facts";
import type { Workspace } from "#metalbrain/workspace";
import type { DraftSettler, GitReader } from "#tools/github/issues/host/ports";
import type { PlanningOptions } from "#tools/github/issues/host/types/PlanningOptions.ts";
import type { Directory } from "#types";

/**
 * What planning's operations receive from the program running them.
 */
export interface PlanningHost {
  /**
   * The workspace whose drafts, snapshot and instructions planning handles.
   */
  readonly workspace: Workspace;
  readonly options: PlanningOptions;
  readonly wordCaps: WordCaps;
  /**
   * Directory of the cached copies of issues.
   */
  readonly cache: Directory;
  readonly reporter: Reporter;
  readonly git: GitReader;
  readonly settler: DraftSettler;
}
