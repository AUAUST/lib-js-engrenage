import type { LoadedConfig } from "#project/config/index";
import type { File } from "#types/File";

export interface DefineDeclarations {
  /**
   * The scope's `src` declarations file, relative to the project root.
   */
  readonly file: File;
  readonly config: LoadedConfig;
}
