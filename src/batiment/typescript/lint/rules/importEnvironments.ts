import type { Rule } from "eslint";

import { checkNamespaces } from "#batiment/structure";
import { defineBoundaryRule } from "#batiment/typescript/lint/utils/defineBoundaryRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

// @debt the rule and its description still name top-level namespaces environments, a user-configured name #872 left for a changeset of its own
export function importEnvironments(host: LintHost): Rule.RuleModule {
  return defineBoundaryRule({
    host,
    check: checkNamespaces,
    description: "A module imports only the environments and categories its environment reaches, and never the root file of an environment.",
  });
}
