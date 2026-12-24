import type { Reporter } from "@auaust/extendo/reports";

import type { HookGuards } from "#metalbrain/claude";
import type { ProjectSource } from "#metalbrain/commands/ports/ProjectSource.ts";
import type { Directory } from "#types";

/**
 * What finds the project metalbrain runs in, its config loaded only by `load`.
 */
export interface SourceProvider {
  /**
   * The project holding `directory`, or the one the run is in, loaded
   * once per run.
   *
   * @throws When its options are invalid, unless `validated` is `false`.
   */
  load(
    directory?: Directory,
    options?: {
      readonly validated?: boolean;
      /**
       * Where the project holding `directory` reports, in place of its default.
       */
      readonly reporter?: Reporter;
    },
  ): Promise<ProjectSource>;
  /**
   * The guards of the project holding `directory`, which may lie in a dependency,
   * asked on every shell command.
   */
  loadGuards(directory: Directory): Promise<HookGuards>;
  /**
   * The repository stated for the checkout at `root`, as `owner/repo`, or
   * `undefined` when nothing states it.
   */
  readRepository(root: Directory): Promise<string | undefined>;
}
