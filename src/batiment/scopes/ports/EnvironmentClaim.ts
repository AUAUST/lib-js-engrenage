import type { Directories } from "#types/Directories.ts";

/**
 * The directories an environment's config claims, which every environment not
 * setting its `dirs` outright drops from its own.
 */
export interface EnvironmentClaim {
  /**
   * The directories the environment's entry owns.
   */
  readonly owns: Directories;
  /**
   * The directories the config sets outright, keeping the environment's own
   * directories unreconciled; `undefined` when it only adjusts them.
   */
  readonly dirs: Directories | undefined;
  /**
   * The directories the config names, outright or through `prepend` and `append`.
   */
  readonly named: Directories;
}
