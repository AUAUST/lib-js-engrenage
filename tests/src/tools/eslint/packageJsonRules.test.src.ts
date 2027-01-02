import { ESLint } from "eslint";
import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { packageJsonFile } from "#constants";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createFixtureConfig } from "#tests/helpers/createFixtureConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import type { Options } from "#tools/eslint/types";

const misorderedPackageJson = `{
  "version": "1.0.0",
  "name": "@fixture/misordered",
  "private": true,
  "description": "Misordered fixture.",
  "type": "module",
  "dependencies": {
    "zod": "^4.0.0",
    "valibot": "^1.0.0"
  }
}
`;

const secondaryFieldsFirstPackageJson = `{
  "name": "@fixture/secondary",
  "private": true,
  "description": "Secondary fields fixture.",
  "sideEffects": false,
  "prettier": "@fixture/prettier",
  "type": "module",
  "scripts": {
    "test": "vitest"
  },
  "dependencies": {
    "valibot": "^1.0.0"
  }
}
`;

const secondaryFieldsLastPackageJson = `{
  "name": "@fixture/secondary",
  "private": true,
  "description": "Secondary fields fixture.",
  "type": "module",
  "scripts": {
    "test": "vitest"
  },
  "dependencies": {
    "valibot": "^1.0.0"
  },
  "sideEffects": false,
  "prettier": "@fixture/prettier"
}
`;

async function lintedPackageJsonRules(
  options?: Options,
  content = misorderedPackageJson,
) {
  const eslint = await getFixtureLinter(options);

  const [result] = await eslint.lintText(content, {
    filePath: packageJsonFile,
  });

  return map(result?.messages ?? [], (message) => message.ruleId);
}

describe("package.json rules", () => {
  test("reports misordered package.json properties and collections, unless disabled", async () => {
    expect(await lintedPackageJsonRules()).toEqual([
      "package-json/order-properties",
      "package-json/sort-collections",
    ]);

    expect(
      await lintedPackageJsonRules({
        packageJson: false,
      }),
    ).not.toContain("package-json/order-properties");
  });

  test("requires a published package's repository only where the checkout has an origin", async () => {
    const content = '{ "name": "@scope/library", "type": "module" }\n';

    const project = createTemporaryProject({ "package.json": content });

    async function lint() {
      const eslint = new ESLint({
        cwd: project.root,
        overrideConfigFile: true,
        overrideConfig: await createFixtureConfig(
          await loadConfig(project.root),
        ),
      });

      const [result] = await eslint.lintText(content, {
        filePath: packageJsonFile,
      });

      return map(result?.messages ?? [], ({ ruleId }) => ruleId);
    }

    runGit(project.root, "init");

    expect(await lint()).not.toContain("package-json/require-repository");

    runGit(
      project.root,
      "remote",
      "add",
      "origin",
      "https://git.example.com/library.git",
    );

    expect(await lint()).toContain("package-json/require-repository");
  });

  test("orders secondary package.json fields after scripts and dependencies", async () => {
    expect(
      await lintedPackageJsonRules(undefined, secondaryFieldsFirstPackageJson),
    ).toEqual(["package-json/order-properties"]);

    expect(
      await lintedPackageJsonRules(undefined, secondaryFieldsLastPackageJson),
    ).toEqual([]);
  });
});
