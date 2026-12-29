import { filter } from "@auaust/toolkit/array";
import { entries, mapValues } from "@auaust/toolkit/object";

import { memberLabels } from "#tools/eslint/defaults/constants";
import { listModuleMembers } from "#tools/eslint/defaults/utils/listModuleMembers.ts";
import type { MemberKind, RuleFacts } from "#tools/eslint/defaults/types";
import type { RuleModule } from "#tools/eslint/types";

type Limits = Readonly<Partial<Record<MemberKind, number>>>;

export function maxPrivateMembers({ limits }: RuleFacts): RuleModule {
  return {
    meta: {
      type: "suggestion",
      docs: {
        description: "A module declares at its top level no more members it does not export than the limit of their kind; a kind without one has no limit.",
      },
      messages: {
        exceeded: "This module declares {{count}} private {{kind}}, over the {{max}} allowed. Move concrete helpers to `utils`.",
      },
      schema: [
        {
          type: "object",
          properties: mapValues(memberLabels, () => {
            return { type: "integer", minimum: 0 } as const;
          }),
          additionalProperties: false,
        },
      ],
      defaultOptions: [
        {
          functions: limits.privateFunctions,
        },
      ],
    },
    create(context) {
      const [maximums] = context.options as [Limits];

      return {
        Program() {
          const members = filter(
            listModuleMembers(context.sourceCode),
            ({ exported }) => !exported,
          );

          for (const [kind, max] of entries(maximums)) {
            const own = filter(members, (member) => member.kind === kind);
            const first = own[max ?? own.length];

            if (first === undefined) {
              continue;
            }

            context.report({
              loc: first.node.loc,
              messageId: "exceeded",
              data: {
                count: String(own.length),
                kind: own.length === 1 ? memberLabels[kind] : kind,
                max: String(max),
              },
            });
          }
        },
      };
    },
  };
}
