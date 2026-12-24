import { defineRestriction } from "#tools/eslint/defaults/utils/defineRestriction.ts";

export const noLooseUndefined = defineRestriction({
  selector: "BinaryExpression[operator=/^[!=]=$/]:matches([right.type='Identifier'][right.name='undefined'], [left.type='Identifier'][left.name='undefined'])",
  message: "Use `x == null` instead of loose comparisons with `undefined`.",
});
