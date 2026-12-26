import type { MetalbrainRules as PluginRules } from "@auaust/metalbrain/lint";

import type { InfoRules } from "#tools/eslint/types/InfoRules.ts";

/**
 * Entries of metalbrain's lint rules, which also accept `info`.
 */
export type MetalbrainRules = InfoRules<PluginRules>;
