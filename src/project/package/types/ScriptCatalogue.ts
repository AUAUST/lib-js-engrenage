import type { ListedScript } from "#project/package/types/ListedScript.ts";

/**
 * Every command the active `package.scripts` contributions give, in
 * the slot's order.
 */
export interface ScriptCatalogue {
  readonly scripts: readonly ListedScript[];
  /**
   * Each script set's `runner`: a set gives `<name>` the command
   * `<runner> <name>`, resolved or not.
   */
  readonly runners: readonly string[];
}
