import type { InputOf } from "@auaust/nexus/options";

import type { structureRulesSchema } from "#tools/eslint/config/schemas/structureRulesSchema.ts";

/**
 * Lint rules of a namespace or domain, by rule name: a rule entry for a rule
 * already registered.
 *
 * @experimental
 */
export type StructureRules = NonNullable<InputOf<typeof structureRulesSchema>>;
