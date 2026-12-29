import type { EntryShape } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type {
  PackPluginFactory,
  Plugin,
  RuleFiles,
  Rules,
} from "#tools/eslint/types";

/**
 * An ESLint plugin, or a function building it from a scope's config, whose
 * packs lint each scope its extension is active in, loaded when the ESLint
 * config is built: `meta.namespace` prefixes its rules, each key of `configs`
 * is a pack of rules alone.
 *
 * @experimental
 */
export interface PackEntry
  extends EntryShape, Lazy<Plugin | PackPluginFactory> {
  /**
   * Specifier of the module exporting the plugin's `Rules` interface, from which
   * sync types its rules in the project's lint config; untyped without it.
   */
  readonly specifier?: string | undefined;
  /**
   * The files of each rule running on others than its pack's, by prefixed rule
   * name; naming a rule the plugin lacks fails.
   */
  readonly ruleFiles?: Readonly<Record<string, RuleFiles>> | undefined;
  /**
   * The entries its rules take instead of their packs' in a scope where a taken
   * pack turns on the rule each key names, such as `off` beside a rule reporting
   * the same code; naming a rule the plugin lacks fails.
   */
  readonly rulesBeside?: Readonly<Record<string, Rules>> | undefined;
  /**
   * The entries its rules take instead of their packs' in a role's files, by role
   * name, wherever a taken pack runs the rule; the role's own `rules` override
   * them, and naming a rule the plugin lacks fails.
   */
  readonly rulesByRole?: Readonly<Record<string, Rules>> | undefined;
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
