import type { Rule } from "eslint";

import { checkTests } from "#batiment/structure";
import { defineBoundaryRule } from "#batiment/typescript/lint/utils/defineBoundaryRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

export function importTests(host: LintHost): Rule.RuleModule {
  return defineBoundaryRule({
    host,
    check: checkTests,
    description: "In a published package, a test that runs against source and dist imports the package name, a source-only test imports internals, and a dist-only test imports the package name and the build output.",
  });
}
