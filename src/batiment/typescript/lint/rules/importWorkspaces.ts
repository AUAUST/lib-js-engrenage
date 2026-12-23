import type { Rule } from "eslint";

import { checkScopes } from "#batiment/structure";
import { defineBoundaryRule } from "#batiment/typescript/lint/utils/defineBoundaryRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

export function importWorkspaces(host: LintHost): Rule.RuleModule {
  return defineBoundaryRule({
    host,
    check: checkScopes,
    description: "A scope never imports a scope inside it, the root never a workspace; it imports any other only by package name, through a declared dependency, onto a subpath it exports.",
  });
}
