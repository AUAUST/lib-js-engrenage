import { declare } from "@auaust/nexus/options";

import { createRuleEntriesSchema } from "#tools/eslint/utils/createRuleEntriesSchema.ts";

/**
 * The `rules` field of namespaces and domains, declaring no merge: their
 * declarations replace each other whole, and lint combines nested members.
 */
export const structureRulesSchema = declare(
  createRuleEntriesSchema("Expected a rule entry"),
  {
    description: [
      "ESLint rules applied to every file the member holds, those of the namespaces and domains inside it included; they win over the rules of roles.",
      "Each value is a rule entry for a rule already registered; the innermost member setting a rule wins, rule by rule.",
    ],
    optional: { value: undefined },
  },
);
