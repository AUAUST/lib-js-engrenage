import type { Entity, NamespaceStructure } from "#batiment/structure/types";
import type { Directory, File } from "#types";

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
   * The scope holding `file`, whether the structure covers it or not; `undefined`
   * outside the project.
   */
  scopeOf(file: File): Directory | undefined;
  /**
   * The walked structure of the top-level namespace `entityOf` places `file` in;
   * `undefined` when that namespace holds none.
   */
  structureOf(file: File): NamespaceStructure | undefined;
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
