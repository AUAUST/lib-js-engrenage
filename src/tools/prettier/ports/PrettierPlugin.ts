import type { EntryShape } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type { Options, Plugin } from "#tools/prettier/types";
import type { Globs } from "#types";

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
  readonly files?: Globs | undefined;
  // @debt `options` is dropped without `files`, with no error telling the contributor
  /**
   * Prettier options for the files `files` matches.
   */
  readonly options?: Options | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "prettier.plugins": PrettierPlugin;
    }
  }
}
