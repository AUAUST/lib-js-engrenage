import type { ApiGroup, Runtime } from "#project/baseline/index.ts";
import type { ExecutionGlobals } from "#project/environments/types/ExecutionGlobals.ts";
import type { ModuleFormat } from "#project/environments/types/ModuleFormat.ts";

export interface ResolvedExecution {
  readonly globals: ExecutionGlobals | undefined;
  readonly apis: readonly ApiGroup[];
  readonly module: ModuleFormat | undefined;
  /**
   * Whether a bundler pass runs: set by its registration, else preset, else the
   * build tool on package entries, else `false`.
   */
  readonly bundled: boolean;
  /**
   * Runtime its globals and syntax level give; `undefined` without globals or a
   * baseline host's syntax level, warning once read.
   */
  readonly runtime: Runtime | undefined;
}
