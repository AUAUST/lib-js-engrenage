import { ESLint, type Linter } from "eslint";

import { createEslintConfig, type Options } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import { isString } from "@auaust/toolkit";
import { filter } from "@auaust/toolkit/array";

import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

function selectRules(ruleId: string | ((ruleId: string) => boolean)) {
  return (candidate: string | null | undefined): boolean => {
    return (
      candidate != null &&
      (isString(ruleId) ? candidate === ruleId : ruleId(candidate))
    );
  };
}

export async function createProjectLinter(
  config: string,
  files: Readonly<Record<string, string>> = {},
  options: Options = {},
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "library",
      type: "module",
      imports: { "#project/*": "./src/project/*" },
    }),
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        moduleResolution: "nodenext",
        allowImportingTsExtensions: true,
        noEmit: true,
      },
    }),
    "engrenage.config.ts": config,
    ...files,
  });

  const overrideConfig = await createEslintConfig(
    await loadConfig(project.root),
    {
      typeAware: false,
      ...options,
    },
  );

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig,
  });

  async function lint(
    file: string,
    ruleId: string | ((ruleId: string) => boolean),
    source?: string,
  ): Promise<Linter.LintMessage[]> {
    const filePath = project.resolve(file);

    const isSelected = selectRules(ruleId);

    const [result] = source === undefined
      ? await eslint.lintFiles([filePath])
      : await eslint.lintText(source, { filePath });

    return filter(result?.messages ?? [], (message) => {
      return isSelected(message.ruleId);
    });
  }

  async function fix(
    file: string,
    ruleId: string | ((ruleId: string) => boolean),
    source: string,
  ): Promise<string> {
    const isSelected = selectRules(ruleId);

    const fixer = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig,
      fix: true,
      ruleFilter: (rule) => isSelected(rule.ruleId),
    });

    const [result] = await fixer.lintText(source, {
      filePath: project.resolve(file),
    });

    return result?.output ?? source;
  }

  return {
    lint,
    fix,
    project,
  };
}
