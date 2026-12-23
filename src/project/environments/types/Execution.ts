import type { ApiGroup } from "#project/baseline";
import type { ExecutionGlobals } from "#project/environments/types/ExecutionGlobals.ts";
import type { ModuleFormat } from "#project/environments/types/ModuleFormat.ts";

/**
 * How an environment's code executes.
 */
export interface Execution {
  /**
   * The host whose globals the code reaches.
   */
  readonly globals?: ExecutionGlobals;
  /**
   * The API groups the code reaches beyond its host's globals, allowed only
   * beside a baseline snapshot.
   */
  readonly apis?: readonly ApiGroup[];
  /**
   * A `YYYY-MM` baseline snapshot for `isomorphic` or `browser` globals, a Node
   * major for `node` globals.
   */
  readonly syntax?: number | string;
  /**
   * The module format the code is written in.
   */
  readonly module?: ModuleFormat;
}
