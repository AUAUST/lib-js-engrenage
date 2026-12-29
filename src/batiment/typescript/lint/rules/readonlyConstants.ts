import type { Rule } from "eslint";

import { constantsRoleName } from "#batiment/roles/constants";
import { isDeeplyReadonly } from "#batiment/typescript/lint/utils/isDeeplyReadonly.ts";
import { defineStructureRule } from "#batiment/typescript/utils/defineStructureRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

export function readonlyConstants({ entities }: LintHost): Rule.RuleModule {
  return defineStructureRule({
    entities,
    description: "The constants file exports deeply read-only values.",
    messages: {
      mutable: "`{{name}}` is not deeply read-only; declare it `as const` or wrap it in `freeze`, or move it out of the constants file.",
    },
    create(context, { fileRole }) {
      const services = context.sourceCode.parserServices;

      // @debt the constants role is found by its preset name, so a project that renames it loses the check
      if (
        fileRole !== constantsRoleName ||
        services?.program == null ||
        services.esTreeNodeToTSNodeMap == null
      ) {
        return {};
      }

      const checker = services.program.getTypeChecker();

      return {
        ExportNamedDeclaration({ declaration }) {
          if (declaration?.type !== "VariableDeclaration") {
            return;
          }

          for (const declarator of declaration.declarations) {
            if (declarator.id.type !== "Identifier") {
              continue;
            }

            const type = checker.getTypeAtLocation(
              services.esTreeNodeToTSNodeMap.get(declarator.id),
            );

            if (!isDeeplyReadonly(type, checker)) {
              context.report({
                node: declarator.id,
                messageId: "mutable",
                data: { name: declarator.id.name },
              });
            }
          }
        },
      };
    },
  });
}
