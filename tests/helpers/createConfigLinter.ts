import { ESLint, type Linter } from "eslint";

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

    return (result?.messages ?? []).map(({ message }) => message);
  };
}
