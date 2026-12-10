import type { Diagnostic } from "typescript";

import type { File } from "#types";

/**
 * Type-checks in-memory sources against TypeScript's library files, reusing the
 * library files it parsed across compilations.
 */
export interface LibraryCompiler {
  /**
   * The first diagnostic of checking `entry` among `sources` against the `lib`
   * libraries, skipping the files of the `trusted` ones; `undefined` when none.
   *
   * @throws When `sources` lacks `entry` or `trusted` names a library
   * outside `lib`.
   */
  compile(options: {
    lib: readonly string[];
    trusted: readonly string[];
    sources: ReadonlyMap<File, string>;
    entry: File;
  }): Diagnostic | undefined;
}
