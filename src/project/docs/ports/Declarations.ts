import type { SourceDeclaration } from "#project/docs/types/SourceDeclaration.ts";
import type { File } from "#types/File.ts";

/**
 * The documented exports of the project's source files.
 *
 * @experimental
 */
export interface Declarations {
  /**
   * Lists the declarations `file` itself exports, in source order, re-exports
   * left out, reading the staged filesystem so earlier writes of the same sync
   * show. Memoized per file for the resolved config's lifetime.
   *
   * @throws When the file does not exist or a JSDoc block carries an undeclared
   * or invalid doc tag.
   */
  of(file: File): Promise<readonly SourceDeclaration[]>;
}
