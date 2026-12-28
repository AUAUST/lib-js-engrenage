import type { Rule } from "eslint";

import { isArray, isPlainObject } from "@auaust/toolkit";
import { join } from "@auaust/toolkit/array";

import { createRuleMeta } from "#tools/eslint/utils/createRuleMeta.ts";
import type { RuleModule } from "#tools/eslint/types";

const message = 'Use `is<Type>` helpers instead of runtime `typeof` comparisons (except `typeof x === "undefined"`).';

function readIgnored(option: unknown): readonly unknown[] {
  return isPlainObject(option) && isArray(option.ignore) ? option.ignore : [];
}

/**
 * The rule reporting each comparison of a `typeof`, those with `"undefined"` or
 * a type of its `ignore` option aside.
 */
export const noRuntimeTypeof: RuleModule = {
  meta: {
    ...createRuleMeta({
      description: message,
      messages: { restricted: message },
    }),
    schema: [
      {
        type: "object",
        properties: {
          ignore: {
            type: "array",
            description: "Types whose comparisons go unreported.",
            items: {
              enum: [
                "bigint",
                "boolean",
                "function",
                "number",
                "object",
                "string",
                "symbol",
              ],
            },
            uniqueItems: true,
          },
        },
        additionalProperties: false,
      },
    ],
  },
  create(context) {
    const ignored = join(
      ["undefined", ...readIgnored(context.options[0])],
      "|",
    );

    const literal = `[type='Literal'][value=/^(${ignored})$/]`;

    return {
      [`BinaryExpression[operator=/^[!=]==?$/]:not(:has(> ${literal})) > UnaryExpression[operator='typeof']`](
        node: Rule.Node,
      ) {
        context.report({ node, messageId: "restricted" });
      },
    };
  },
};
