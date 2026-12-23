import type { Rule } from "eslint";

import { toProjectPath } from "#batiment/typescript/lint/utils/toProjectPath.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

const message = "Test files belong under the test directories.";

export function noMisplacedTests({
  root,
  isMisplacedTest,
}: LintHost): Rule.RuleModule {
  return {
    meta: {
      type: "problem",
      docs: { description: message },
      messages: { restricted: message },
      schema: [],
    },
    create(context) {
      return {
        Program(program) {
          if (isMisplacedTest(toProjectPath(root, context.filename))) {
            context.report({ node: program, messageId: "restricted" });
          }
        },
      };
    },
  };
}
