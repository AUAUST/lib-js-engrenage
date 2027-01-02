import { ESLint } from "eslint";

import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

export async function lintedProjectRules(
  source: string,
  { filePath = "src/index.ts", engrenageConfig = "export default {};\n" } = {},
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "project",
      type: "module",
      imports: {
        "#*": "./src/*.ts",
      },
      dependencies: {
        valibot: "*",
      },
    }),
    "engrenage.config.ts": engrenageConfig,
    "tsconfig.json": JSON.stringify({
      compilerOptions: {
        module: "nodenext",
        allowImportingTsExtensions: true,
        paths: {
          "$lib/*": ["./src/lib/*"],
        },
      },
    }),
    "src/thing.ts": "export const thing = 1;\n",
    "src/things.ts": "export const one = 1;\n",
    "src/other.ts": "export const other = 1;\n",
    "src/manifest.ts": "export default {};\n",
    "src/lib/thing.ts": "export const thing = 1;\n",
  });

  const eslint = new ESLint({
    cwd: project.root,
    overrideConfigFile: true,
    overrideConfig: await createFixtureConfig(await loadConfig(project.root), {
      typeAware: false,
    }),
  });

  const [result] = await eslint.lintText(source, { filePath });

  return map(result?.messages ?? [], (message) => message.ruleId);
}
