import type { Directories, Directory } from "#types";

/**
 * A scope's package, with the other scopes it depends on.
 */
export interface ScopePackage {
  readonly scope: Directory;
  readonly published: boolean;
  /**
   * The scopes the package declares as dependencies of any kind.
   */
  readonly dependencies: Directories;
  /**
   * Those of `dependencies` installed with the package, development ones left out.
   */
  readonly installed: Directories;
}
