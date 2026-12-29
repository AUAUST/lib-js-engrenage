import type { LintPack } from "#tools/eslint/types/LintPack.ts";
import type { Plugin } from "#tools/eslint/types/Plugin.ts";
import type { RuleFiles } from "#tools/eslint/types/RuleFiles.ts";
import type { Rules } from "#tools/eslint/types/Rules.ts";

/**
 * A plugin contributed to `eslint.packs`, read by the pack convention.
 */
export interface LintLibrary {
  /**
   * Name of the extension contributing it.
   */
  readonly extension: string;
  readonly prefix: string;
  readonly plugin: Plugin;
  /**
   * Its packs, type-checked ones left inside the pack they follow.
   */
  readonly packs: Readonly<Record<string, LintPack>>;
  /**
   * The files its entry states, by prefixed rule name.
   */
  readonly ruleFiles: Readonly<Record<string, RuleFiles>>;
  /**
   * The entries its rules take beside another pack's rule, by that rule's name.
   */
  readonly rulesBeside: Readonly<Record<string, Rules>>;
  /**
   * The entries its rules take in a role's files, by role name.
   */
  readonly rulesByRole: Readonly<Record<string, Rules>>;
}
