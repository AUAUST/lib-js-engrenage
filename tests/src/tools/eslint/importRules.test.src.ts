import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";
import { lintedProjectRules } from "#tests/helpers/lintedProjectRules.ts";
import { lintedRules } from "#tests/helpers/lintedRules.ts";

describe("import rules", () => {
  test("reports misordered and unused imports", async () => {
    expect(
      await lintedRules("src/imports.ts", {
        typeAware: false,
      }),
    ).toEqual([
      "engrenage/sort-named-imports",
      "engrenage/sort-imports",
      "engrenage/sort-imports",
      "engrenage/no-unused-imports",
    ]);
  });

  test("sorts the project's own tsconfig path aliases with the project imports", async () => {
    const project = createTemporaryProject({
      "package.json": '{ "name": "aliases", "type": "module" }',
      "engrenage.config.ts": "export default {};\n",
      "tsconfig.json": JSON.stringify({
        compilerOptions: {
          module: "nodenext",
          paths: {
            "$lib/*": ["./src/lib/*"],
          },
        },
      }),
      "src/lib/thing.ts": "export const thing = 1;\n",
    });

    const eslint = new ESLint({
      cwd: project.root,
      overrideConfigFile: true,
      overrideConfig: await createFixtureConfig(
        await loadConfig(project.root),
        {
          typeAware: false,
        },
      ),
    });

    const [result] = await eslint.lintText(
      'import { string } from "valibot";\n\nimport { thing } from "$lib/thing";\n\nexport const values = [string, thing];\n',
      {
        filePath: "src/index.ts",
      },
    );

    expect(map(result?.messages ?? [], (message) => message.ruleId)).toEqual(
      [],
    );
  });

  test("groups project namespace and default imports and exports last, unless a comment splits them", async () => {
    expect(
      await lintedProjectRules(`import { string } from "valibot";

import { thing } from "#thing";

import * as things from "#things";

import manifest from "#manifest";

// Partition
import { other } from "#other";

export * as registry from "#things";
export { thing as alias } from "#thing";

export const values = [string, thing, things, manifest, other];
`),
    ).toEqual(["engrenage/sort-exports"]);

    expect(
      await lintedProjectRules(`import * as things from "#things";
import manifest from "#manifest";
import { thing } from "#thing";

export const values = [things, manifest, thing];
`),
    ).toEqual(["engrenage/sort-imports", "engrenage/sort-imports"]);
  });

  test("leaves namespace members of TypeScript files to the type checker", async () => {
    expect(
      await lintedProjectRules(`import * as things from "#things";

export const values = [things.two];
`),
    ).toEqual([]);
  });

  test("allows computed access on a namespace import in other code files, but not an unknown name", async () => {
    expect(
      await lintedProjectRules(
        `import * as things from "#things";

const key = "one";

export const values = [things[key], things.two];
`,
        {
          filePath: "src/index.js",
          engrenageConfig: `export default { src: { languages: ["typescript", "javascript"] } };\n`,
        },
      ),
    ).toEqual(["import-x/namespace"]);
  });

  test("reports namespace imports and exports of dependencies, but not of project modules", async () => {
    expect(
      await lintedProjectRules(`import * as path from "node:path";

import * as v from "valibot";

import * as things from "#things";
import * as alias from "$lib/thing";

export * as valibot from "valibot";
export * from "valibot";

export const values = [path, v, things, alias];
`),
    ).toEqual([
      "engrenage/no-external-namespace",
      "engrenage/no-external-namespace",
      "engrenage/no-external-namespace",
    ]);
  });

  test("reports builtin imports without node: and undashed text encodings", async () => {
    const eslint = await getFixtureLinter({
      typeAware: false,
    });

    const [result] = await eslint.lintText(
      `import { readFileSync } from "fs";

export const content = readFileSync("file.txt", "utf-8");

export const decoder = new TextDecoder("UTF8");
`,
      {
        filePath: "src/encoding.ts",
      },
    );

    expect(
      map(result?.messages ?? [], (message) => {
        return `${message.line}:${message.ruleId}`;
      }),
    ).toEqual([
      "1:engrenage/prefer-node-protocol",
      "5:engrenage/text-encoding-identifier-case",
    ]);
  });
});
