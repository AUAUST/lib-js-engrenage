import type { Entity } from "#batiment/structure/types/Entity.ts";
import type { File } from "#types/File.ts";

/**
 * Answers where each project file sits in the structure and how other
 * modules import it.
 */
export interface EntityIndex {
  /**
   * Describes where `file`, absolute or relative to the project root, sits in
   * the structure of its top-level namespace, scope or build output; `undefined`
   * when it lies in none of them or in a directory the structure leaves
   * uncovered. Memoized per file.
   */
  entityOf(file: File): Entity | undefined;
  /**
   * The `#…` alias specifier other modules import `file` by; `undefined` when
   * no alias targets it.
   */
  specifierOf(file: File): string | undefined;
  /**
   * The package subpath, `.` or `./…`, whose entry is `file`; `undefined` when
   * no package entry is.
   */
  entrySubpathOf(file: File): string | undefined;
  /**
   * Whether `file` lies under the directory of a top-level namespace, a scope or
   * the build output, even one `entityOf` leaves uncovered.
   */
  withinStructure(file: File): boolean;
}
