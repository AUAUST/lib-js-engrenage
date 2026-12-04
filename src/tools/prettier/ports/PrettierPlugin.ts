import type { EntryShape } from "#foundation/extensions/index.ts";
import type { Lazy } from "#foundation/modules/index.ts";
import type { Options } from "#tools/prettier/types/Options.ts";
import type { Plugin } from "#tools/prettier/types/Plugin.ts";
import type { Globs } from "#types/Globs.ts";

/**
 * A Prettier plugin, loaded when the Prettier config is built.
 */
export interface PrettierPlugin extends EntryShape, Lazy<Plugin> {
  /**
   * Plugin name, unique across the slot.
   */
  readonly name: string;
  /**
   * Globs of an override applying `options` to matching files.
   */
  readonly files?: Globs;
  // @debt `options` is dropped without `files`, with no error telling the contributor
  /**
   * Prettier options for the files `files` matches.
   */
  readonly options?: Options;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "prettier.plugins": PrettierPlugin;
    }
  }
}
