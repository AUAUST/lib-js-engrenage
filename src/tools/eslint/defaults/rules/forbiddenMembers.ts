import { includes } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import { memberLabels } from "#tools/eslint/defaults/constants";
import { listModuleMembers } from "#tools/eslint/defaults/utils/listModuleMembers.ts";
import type { MemberKind, RuleFacts } from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

interface Options {
  readonly kinds: readonly MemberKind[];
}

export function forbiddenMembers({ entities }: RuleFacts): RuleModule {
  return {
    meta: {
      type: "problem",
      docs: {
        description: "A module declares at its top level, exported or not, no member of the kinds its role forbids.",
      },
      messages: {
        forbidden: "This module declares the {{kind}} `{{name}}`, not allowed {{place}}. Move it out of this file.",
      },
      schema: [
        {
          type: "object",
          properties: {
            kinds: {
              type: "array",
              items: { enum: keys(memberLabels) },
              uniqueItems: true,
            },
          },
          additionalProperties: false,
        },
      ],
      defaultOptions: [
        {
          kinds: [],
        },
      ],
    },
    create(context) {
      const [{ kinds }] = context.options as [Options];

      if (kinds.length === 0) {
        return {};
      }

      return {
        Program() {
          const role = entities.entityOf(context.filename)?.role;

          for (const { kind, name, node } of listModuleMembers(
            context.sourceCode,
          )) {
            if (!includes(kinds, kind)) {
              continue;
            }

            context.report({
              loc: node.loc,
              messageId: "forbidden",
              data: {
                kind: memberLabels[kind],
                name,
                place: role === undefined ? "here" : `in the \`${role}\` role`,
              },
            });
          }
        },
      };
    },
  };
}
