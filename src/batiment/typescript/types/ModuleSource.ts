import type { File } from "#types";

/**
 * A module file with the compiler option its imports are read under.
 */
export interface ModuleSource {
  readonly file: File;
  /**
   * The option of the scope the file belongs to.
   */
  readonly verbatimModuleSyntax: boolean;
}
