import type { LintPack } from "#tools/eslint/types/LintPack.ts";
import type { Plugin } from "#tools/eslint/types/Plugin.ts";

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
}
