import { basename, extname } from "node:path";

import type { Rule } from "eslint";

import { filter } from "@auaust/toolkit/array";

import { fillRolePlaceholders } from "#batiment/roles";
import { indexRoleName } from "#batiment/roles/constants";
import { defineStructureRule } from "#batiment/typescript/utils/defineStructureRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

export function roleCompanions({
  entities,
  hasCompanion,
}: LintHost): Rule.RuleModule {
  return defineStructureRule({
    entities,
    description: "A module of a role with `companions` has a file matching each of them.",
    messages: {
      missing: "The {{role}} role requires {{companion}} for this module; create it.",
    },
    create(context, { role, fileRole, contract, location }) {
      const companions = contract?.companions;

      if (
        role === undefined ||
        companions === undefined ||
        fileRole === indexRoleName
      ) {
        return {};
      }

      const missing = filter(
        fillRolePlaceholders(
          companions,
          location,
          basename(context.filename, extname(context.filename)),
        ),
        (companion) => {
          return !hasCompanion(companion);
        },
      );

      return {
        Program() {
          for (const companion of missing) {
            context.report({
              loc: { line: 1, column: 0 },
              messageId: "missing",
              data: { role, companion },
            });
          }
        },
      };
    },
  });
}
