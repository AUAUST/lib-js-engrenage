import type { FoundConfig } from "#foundation/config/types";
import type { Directory } from "#types";

/**
 * Loads one tool's config, returning the same value for a project root until it
 * is refreshed or falls out of the bounded cache.
 */
export interface ConfigLoader<Missing> {
  /**
   * Loads the config of the project holding `start`, an absolute path.
   *
   * @throws When a directory holds the config in several forms, or the file
   * fails to import.
   */
  load(
    start: Directory,
    options?: {
      /**
       * Whether to climb from `start` to the project root; `false` takes
       * `start` as the root.
       */
      searchParents?: boolean;
    },
  ): Promise<FoundConfig<Missing>>;
  /**
   * Drops the config of `root`, so the next load reads it again.
   */
  refresh(root: Directory): void;
}
