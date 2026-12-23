import { isArray } from "@auaust/toolkit";

import type { Rule } from "#tools/eslint/types";

export function isInfoRule(rule: Rule | undefined): boolean {
  return rule === "info" || (isArray(rule) && rule[0] === "info");
}
