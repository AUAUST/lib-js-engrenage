import type { CompilerOptions } from "typescript";

import type { Accessors } from "#foundation/options/index.ts";
import type { Paths } from "#project/tsconfig/types/Paths.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

/**
 * The project's tsconfig, parsed on first access, its `extends` chain read
 * from staged files; a field read directly fails when unset, its `optional`
 * counterpart reading `undefined`.
 */
export type Tsconfig = Accessors<{
  compilerOptions: CompilerOptions | undefined;
  /**
   * Relative to the project root; fails when it is the root itself.
   */
  outDir: Directory | undefined;
  paths: Paths | undefined;
  /**
   * Paths of the referenced projects, empty without references.
   */
  references: readonly File[];
}>;
