import { expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { listLintedEndings } from "#tools/eslint/operations/listLintedEndings.ts";

async function listEndings(
  config: string,
  { withEslint = true }: { readonly withEslint?: boolean } = {},
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      type: "module",
      devDependencies: withEslint ? { eslint: "*" } : {},
    }),
    "engrenage.config.ts": "export default {};\n",
    "eslint.config.ts": `export default ${config};\n`,
  });

  return listLintedEndings(await loadConfig(project.root));
}

const builtIn = [".js", ".mjs", ".cjs"];

test.each([
  [
    "no files",
    [
      {
        rules: {},
      },
    ],
    [],
  ],
  [
    "braces",
    [
      {
        files: ["src/**/*.{ts,tsx}"],
      },
    ],
    [".ts", ".tsx"],
  ],
  [
    "a file name",
    [
      {
        files: ["**/package.json"],
      },
    ],
    ["package.json"],
  ],
  [
    "endings within another",
    [
      {
        files: ["**/*.d.ts"],
      },
      {
        files: ["**/*.ts", "a/extension.ts"],
      },
    ],
    [".ts"],
  ],
  [
    "patterns matched together",
    [
      {
        files: [
          ["src/**", "*.vue"],
          ["**/*.ts", "**/*.css"],
        ],
      },
    ],
    [".vue"],
  ],
  [
    "patterns linting nothing alone",
    [
      {
        files: ["*", "src/*", "!a.ts"],
      },
    ],
    [],
  ],
])("lists the endings a config adds: %s", async (_, configs, added) => {
  const endings = await listEndings(JSON.stringify(configs));

  expect(endings).toEqual([...builtIn, ...added]);
});

test("allows any name where a pattern leaves the ending open", async () => {
  const endings = await listEndings('[{ files: ["bin/run*"] }]');

  expect(endings).toEqual([""]);
});

test("lists none without ESLint", async () => {
  const endings = await listEndings('[{ files: ["**/*.ts"] }]', {
    withEslint: false,
  });

  expect(endings).toEqual([]);
});
