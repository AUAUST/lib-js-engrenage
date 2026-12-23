import type { BatimentRules as PluginRules } from "#batiment/typescript";
import type { InfoRules } from "#tools/eslint/types/InfoRules.ts";

/**
 * Entries of batiment's lint rules, which also accept `info`.
 */
export type BatimentRules = InfoRules<PluginRules>;
