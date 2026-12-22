import type { ConfigLookup } from "#foundation/config/types/ConfigLookup.ts";
import type { Directory } from "#types";

export interface ConfigLoaderOptions<Missing> extends ConfigLookup {
  /**
   * Creates one climb's check of whether a directory without a config is the
   * project root, ending it.
   */
  createRootCheck(
    start: Directory,
  ): (directory: Directory) => boolean | Promise<boolean>;
  /**
   * What stands for the config of a project without a config file.
   */
  missing(root: Directory): Missing;
}
