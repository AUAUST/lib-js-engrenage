import type { Lazy } from "#foundation/modules";
import type { EntryShape } from "#nexus/extensions";
import type { Plugin } from "#tools/eslint/types";

/**
 * An ESLint plugin whose packs lint each scope its extension is active in, loaded
 * when the ESLint config is built: `meta.namespace` prefixes its rules, each key
 * of `configs` is a pack of rules alone.
 *
 * @experimental
 */
export interface PackEntry extends EntryShape, Lazy<Plugin> {
  /**
   * Specifier of the module exporting the plugin's `Rules` interface, from which
   * sync types its rules in the project's lint config; untyped without it.
   */
  readonly specifier?: string;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "eslint.packs": PackEntry;
    }

    /**
     * Rule entries of the plugins contributed to `eslint.packs`, by prefixed name.
     */
    interface PackRules {}
  }
}
