import { ESLint, type Linter } from "eslint";

import { map } from "@auaust/toolkit/array";
import type { Directory, File } from "@auaust/engrenage";

export function createConfigLinter(
  root: Directory,
  config: readonly Linter.Config[],
  rule: string,
) {
  const eslint = new ESLint({
    cwd: root,
    overrideConfigFile: true,
    overrideConfig: [
      ...config,
      {
        languageOptions: {
          parserOptions: { projectService: false },
        },
      },
    ],
    ruleFilter: ({ ruleId }) => ruleId === rule,
  });

  return async (file: File, source: string) => {
    const [result] = await eslint.lintText(source, { filePath: file });

    return map(result?.messages ?? [], ({ message }) => message);
  };
}
