import type { Rule } from "eslint";

import { checkSurfaces } from "#batiment/structure";
import { defineBoundaryRule } from "#batiment/typescript/lint/utils/defineBoundaryRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

export function importSurfaces(host: LintHost): Rule.RuleModule {
  return defineBoundaryRule({
    host,
    check: checkSurfaces,
    description: "An element imports its own, ancestor and global roles, and other domains only through their public roles; a type-only role imports with `import type`.",
  });
}
