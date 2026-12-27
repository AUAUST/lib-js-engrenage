import type { InputOf } from "@auaust/nexus/options";

import type { roleRulesSchema } from "#tools/eslint/config/schemas/roleRulesSchema.ts";

/**
 * Lint rules of a role, by key: a rule entry for a rule already registered.
 *
 * @experimental
 */
export type RoleRules = NonNullable<InputOf<typeof roleRulesSchema>>;
