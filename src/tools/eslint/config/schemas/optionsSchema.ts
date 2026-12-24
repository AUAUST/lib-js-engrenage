import {
  boolean,
  custom,
  optional,
  record,
  strictObject,
  string,
} from "valibot";

import { isFunction } from "@auaust/toolkit";

import type { RoleRuleLoader } from "#tools/eslint/types";

/**
 * Validates `defineEslintConfig`'s options, each switch defaulting to on:
 * `recommended` covers every upstream preset, `typeAware` the rules needing
 * type information. `roleRules` maps role names to rule keys to the loaders
 * of their role rules.
 */
export const optionsSchema = strictObject({
  ignore: optional(boolean(), true),
  recommended: optional(boolean(), true),
  packageJson: optional(boolean(), true),
  typeAware: optional(boolean(), true),
  roleRules: optional(
    record(
      string(),
      record(
        string(),
        custom<RoleRuleLoader>(
          isFunction,
          "Expected a function loading a `defineRoleRule` rule",
        ),
      ),
    ),
    {},
  ),
});
