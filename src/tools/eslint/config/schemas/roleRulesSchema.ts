import {
  custom,
  is,
  picklist,
  record,
  string,
  tupleWithRest,
  union,
  unknown,
  type InferInput,
} from "valibot";

import { declare } from "#foundation/options";

const severitySchema = picklist(["off", "warn", "error", 0, 1, 2]);

const ruleEntrySchema = union([
  severitySchema,
  tupleWithRest([severitySchema], unknown()),
]);

type RuleEntry = InferInput<typeof ruleEntrySchema>;

function isRuleEntry(value: unknown): value is RuleEntry {
  return is(ruleEntrySchema, value);
}

const ruleEntriesSchema = record(
  string(),
  custom<RuleEntry>(
    isRuleEntry,
    "Expected a rule entry; give a role rule module to the lint config's `roleRules` option, keyed by role name",
  ),
);

export const roleRulesSchema = declare(ruleEntriesSchema, {
  merge: { kind: "tree" },
  description: [
    "ESLint rules applied to the role's files only, never to the files of its nested roles.",
    "Each value is a rule entry for a rule already registered; the lint config's `roleRules` option gives a role its rule modules.",
  ],
  optional: { value: undefined },
});
