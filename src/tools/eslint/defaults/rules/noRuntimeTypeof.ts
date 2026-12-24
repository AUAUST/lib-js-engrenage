import { defineRestriction } from "#tools/eslint/defaults/utils/defineRestriction.ts";

export const noRuntimeTypeof = defineRestriction({
  selector: "BinaryExpression[operator=/^[!=]==?$/]:not([left.type='Literal'][left.value='undefined'], [right.type='Literal'][right.value='undefined']) > UnaryExpression[operator='typeof']",
  message: 'Use `is<Type>` helpers instead of runtime `typeof` comparisons (except `typeof x === "undefined"`).',
});
