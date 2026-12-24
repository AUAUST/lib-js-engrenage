import type { Reporter } from "@auaust/extendo/reports";

import type { WordCaps } from "#metalbrain/facts";
import type {
  DraftSettler,
  GitReader,
} from "#metalbrain/planning/issues/host/ports";
import type { PlanningOptions } from "#metalbrain/planning/issues/host/types/PlanningOptions.ts";
import type { Workspace } from "#metalbrain/workspace";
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
  /**
   * Where the host states the current repository, as messages say it.
   */
  readonly repositoryOption: string;
  readonly wordCaps: WordCaps;
  /**
   * The host's command generating the planning sheet.
   */
  readonly sheetCommand: string;
  /**
   * Directory of the cached copies of issues.
   */
  readonly cache: Directory;
  readonly reporter: Reporter;
  readonly git: GitReader;
  readonly settler: DraftSettler;
}
