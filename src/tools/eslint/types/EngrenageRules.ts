import type { EngrenageRules as PluginRules } from "#tools/eslint/defaults";
import type { InfoRules } from "#tools/eslint/types/InfoRules.ts";

/**
 * Entries of engrenage's own lint rules, which also accept `info`.
 */
export type EngrenageRules = InfoRules<PluginRules>;
