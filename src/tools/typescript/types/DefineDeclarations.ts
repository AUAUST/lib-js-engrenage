import type { LoadedConfig } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

export interface DefineDeclarations {
  /**
   * The scope's `src` declarations file, relative to the project root.
   */
  readonly file: File;
  readonly config: LoadedConfig;
}
