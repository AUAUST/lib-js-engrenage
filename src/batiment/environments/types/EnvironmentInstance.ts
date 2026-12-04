import type { EnvironmentPlacement } from "#batiment/environments/types/EnvironmentPlacement.ts";
import type { Directories } from "#types/Directories.ts";
import type { Directory } from "#types/Directory.ts";
import type { Files } from "#types/Files.ts";

/**
 * A registered environment in one scope: the placements it keeps there, every
 * path relative to the project root.
 */
export interface EnvironmentInstance {
  /**
   * Names the registered environment.
   */
  readonly environment: string;
  /**
   * The directory of the scope, `.` for the root.
   */
  readonly scope: Directory;
  /**
   * The directories the environment is placed on in the scope.
   */
  readonly dirs: Directories;
  /**
   * The files the environment is placed on in the scope.
   */
  readonly files: Files;
  /**
   * The directory placements of other environments below `dirs`, which replace
   * this environment in their subtrees.
   */
  readonly nested: readonly EnvironmentPlacement[];
  /**
   * Whether its placements hold a file Git does not ignore that no other
   * environment's placement nested in them takes.
   */
  readonly active: boolean;
}
