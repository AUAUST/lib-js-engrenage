/**
 * A package shipping instructions to a project.
 */
export interface ContributingPackage {
  /**
   * Root of the package, slash-terminated.
   */
  readonly root: URL;
  /**
   * Whether the package also ships texts of another, which it does not register;
   * without it, one is an error.
   */
  readonly shipsOthers?: boolean;
}
