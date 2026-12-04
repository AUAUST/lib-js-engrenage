import type { EnvironmentExecution } from "#batiment/environments/index.ts";
import type { ApiGroup } from "#project/baseline/index.ts";
import type { ExecutionGlobals } from "#project/environments/types/ExecutionGlobals.ts";
import type { ModuleFormat } from "#project/environments/types/ModuleFormat.ts";

/**
 * Batiment's execution narrowed to engrenage's hosts, API groups and
 * module formats.
 */
export interface Execution extends EnvironmentExecution {
  readonly globals?: ExecutionGlobals;
  /**
   * Allowed only beside a baseline snapshot.
   */
  readonly apis?: readonly ApiGroup[];
  /**
   * A `YYYY-MM` baseline snapshot for `isomorphic` or `browser` globals, a Node
   * major for `node` globals.
   */
  readonly syntax?: number | string;
  readonly module?: ModuleFormat;
}
