import type { Rule } from "eslint";

import { checkLayers } from "#batiment/structure";
import { defineBoundaryRule } from "#batiment/typescript/lint/utils/defineBoundaryRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

export function importLayers(host: LintHost): Rule.RuleModule {
  return defineBoundaryRule({
    host,
    check: checkLayers,
    description: "An element imports only the index.ts of a domain in a lower layer, of a non-isolated peer or of its own sub-domain.",
  });
}
