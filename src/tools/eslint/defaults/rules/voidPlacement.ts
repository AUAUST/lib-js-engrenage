import { join } from "@auaust/toolkit/array";

import { defineRestriction } from "#tools/eslint/defaults/utils/defineRestriction.ts";

const returned = ":matches(ReturnStatement, ArrowFunctionExpression) > UnaryExpression";

const inertOperands = join(
  [
    "ArrayExpression",
    "ArrowFunctionExpression",
    "ClassExpression",
    "FunctionExpression",
    "Identifier",
    "Literal",
    "MemberExpression",
    "MetaProperty",
    "ObjectExpression",
    "TemplateLiteral",
    "ThisExpression",
  ],
  "|",
);

export const voidPlacement = defineRestriction({
  selector: `UnaryExpression[operator='void']:not(ExpressionStatement > UnaryExpression):not(${returned}), ${returned}[operator='void'][argument.type=/^(${inertOperands})$/]`,
  message: "Use `void` only as a standalone statement or to discard the value of a returned action, as in `void promise`, `return void call()` or `() => void call()`.",
});
