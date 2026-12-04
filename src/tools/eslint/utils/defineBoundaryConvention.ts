import { boundaryMessages } from "#tools/eslint/constants.ts";
import { defineBoundaryRule } from "#tools/eslint/utils/defineBoundaryRule.ts";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import type {
  BoundaryViolation,
  ImportEdge,
  ImportGrants,
} from "#batiment/structure/index.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";

export function defineBoundaryConvention({
  check,
  description,
}: {
  check(edge: ImportEdge, grants: ImportGrants): BoundaryViolation | undefined;
  description: string;
}): Convention {
  return defineConvention({
    sections: {
      structure: "structure",
      entities: "entities",
      resolveImport: "importResolver",
      grants: "importGrants",
    },
    rule: ({ grants, ...graph }, { root }) => {
      return defineBoundaryRule({
        root,
        graph,
        grants,
        description,
        check,
        messages: boundaryMessages,
      });
    },
  });
}
