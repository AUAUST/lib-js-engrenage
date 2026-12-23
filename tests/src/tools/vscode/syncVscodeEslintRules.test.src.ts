import { fileURLToPath } from "node:url";

import { array, literal, looseObject, strictObject, string } from "valibot";
import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { validate } from "#foundation/options";
import { loadConfig } from "#project/config";
import { eslintPackageJson } from "#tests/constants.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { syncVscodeFiles } from "#tools/vscode";

const eslintEntry = fileURLToPath(
  new URL("../../../../src/tools/eslint/index.ts", import.meta.url),
);

describe("syncVscodeFiles", { timeout: binaryTimeout }, () => {
  test("shows the rules the ESLint config declares as info at info severity", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": "export default {};\n",
      "eslint.config.ts": `import { defineEslintConfig } from ${JSON.stringify(eslintEntry)};

export default defineEslintConfig({}, {
  rules: {
    "no-console": "info",
    "engrenage/naming-convention": "error",
  },
});
`,
      "package.json": eslintPackageJson,
    });

    mockCwd(project.root);

    const config = await loadConfig(project.root);

    await syncVscodeFiles(config, {
      settings: true,
    });

    await config.context.filesystem.flush();

    const settings = validate(
      looseObject({
        "eslint.rules.customizations": array(
          strictObject({
            rule: string(),
            severity: literal("info"),
          }),
        ),
      }),
      JSON.parse(project.read(".vscode/settings.json")),
      "VS Code settings",
    );

    const rules = map(settings["eslint.rules.customizations"], ({ rule }) => {
      return rule;
    });

    expect(rules).toContain("no-console");

    expect(rules).toContain("engrenage/no-unused-vars");

    expect(rules).not.toContain("engrenage/naming-convention");
  });

  test("keeps the project's own rule customizations beside the synced ones, renaming those under the former prefix", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": "export default {};\n",
      "eslint.config.ts": `import { defineEslintConfig } from ${JSON.stringify(eslintEntry)};

export default defineEslintConfig({}, {
  rules: {
    "no-console": "info",
  },
});
`,
      "package.json": eslintPackageJson,
      ".vscode/settings.json": `{
  "eslint.rules.customizations": [
    { "rule": "no-console", "severity": "warn" },
    { "rule": "project/own", "severity": "off" },
    { "rule": "auaust/no-unused-vars", "severity": "warn" }
  ]
}
`,
    });

    mockCwd(project.root);

    const config = await loadConfig(project.root);

    await syncVscodeFiles(config);

    await config.context.filesystem.flush();

    const settings = validate(
      looseObject({
        "eslint.rules.customizations": array(
          strictObject({
            rule: string(),
            severity: string(),
          }),
        ),
      }),
      JSON.parse(project.read(".vscode/settings.json")),
      "VS Code settings",
    );

    const customizations = settings["eslint.rules.customizations"];

    expect(customizations.slice(0, 3)).toEqual([
      {
        rule: "no-console",
        severity: "warn",
      },
      {
        rule: "project/own",
        severity: "off",
      },
      {
        rule: "engrenage/no-unused-vars",
        severity: "warn",
      },
    ]);

    expect(customizations).toContainEqual({
      rule: "engrenage/naming-convention",
      severity: "info",
    });

    await syncVscodeFiles(config);

    expect(config.context.filesystem.discard()).toEqual([]);
  });
});
