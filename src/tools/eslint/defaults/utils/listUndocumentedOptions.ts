import { AST_NODE_TYPES, type TSESTree } from "@typescript-eslint/types";
import type { SourceCode } from "eslint";

import { flatMap } from "@auaust/toolkit/array";

import { listInlineOptions } from "#tools/eslint/defaults/utils/listInlineOptions.ts";
import { readMemberName } from "#tools/eslint/defaults/utils/readMemberName.ts";

/**
 * Lists the undocumented options of `literal` and of the options types its
 * members hold inline, each with the path of its `owner`.
 */
export function listUndocumentedOptions(
  literal: TSESTree.TSTypeLiteral,
  owner: string,
  reading: {
    isDocumented(node: TSESTree.Node): boolean;
    sourceCode: SourceCode;
  },
): { node: TSESTree.TypeElement; name: string; owner: string }[] {
  return flatMap(literal.members, (node) => {
    const name = readMemberName(reading.sourceCode, node);

    const nested = node.type === AST_NODE_TYPES.TSPropertySignature
      ? listInlineOptions(node, name)
      : [];

    return [
      ...(reading.isDocumented(node)
        ? []
        : [
            {
              node,
              name,
              owner,
            },
          ]),
      ...flatMap(nested, (inner) => {
        return listUndocumentedOptions(inner, `${owner}.${name}`, reading);
      }),
    ];
  });
}
