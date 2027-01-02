import { ESLint } from "eslint";

import { createEslintConfig } from "@auaust/engrenage/eslint";
import { loadConfig } from "@auaust/engrenage/extensions";
import { filter, map } from "@auaust/toolkit/array";
import { assign } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { createBoundaryProject } from "#tests/helpers/createBoundaryProject.ts";

export async function createBoundaryLinter(
  prefix = "batiment/import-",
  project = createBoundaryProject(),
) {
  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createEslintConfig(await loadConfig(project.root), {
      typeAware: false,
    }),
  });

  async function report(filePath: string, source: string) {
    const [result] = await eslint.lintText(source, {
      filePath: project.resolve(filePath),
    });

    return filter(result?.messages ?? [], ({ ruleId }) => {
      return startsWith(ruleId, prefix) === true;
    });
  }

  async function lint(filePath: string, source: string) {
    return map(await report(filePath, source), ({ ruleId }) => ruleId);
  }

  return assign(lint, {
    messages: async (filePath: string, source: string) => {
      return map(await report(filePath, source), ({ message }) => message);
    },
  });
}
