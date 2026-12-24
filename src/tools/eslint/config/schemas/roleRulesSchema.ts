import { declare } from "#foundation/options";
import { createRuleEntriesSchema } from "#tools/eslint/utils/createRuleEntriesSchema.ts";

const ruleEntriesSchema = createRuleEntriesSchema(
  "Expected a rule entry; give a role rule module to the lint config's `roleRules` option, keyed by role name",
);

export const roleRulesSchema = declare(ruleEntriesSchema, {
  merge: { kind: "tree" },
  description: [
    "ESLint rules applied to the role's files only, never to the files of its nested roles.",
    "Each value is a rule entry for a rule already registered; the lint config's `roleRules` option gives a role its rule modules.",
  ],
  optional: { value: undefined },
});
