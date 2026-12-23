import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { MissingEslintError } from "#tools/eslint/errors/MissingEslintError.ts";
import { listAdvisoryMessages } from "#tools/eslint/operations/listAdvisoryMessages.ts";

function sourcePath(path: string): string {
  return fileURLToPath(new URL(`../../../../${path}`, import.meta.url));
}

async function listEditedMessages(configArguments: string, source: string) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      type: "module",
      devDependencies: { eslint: "*" },
    }),
    "tsconfig.json": JSON.stringify({
      extends: sourcePath("data/tsconfig/base.json"),
      include: ["**/*.ts"],
    }),
    "engrenage.config.ts": "export default {};\n",
    "eslint.config.ts": `import { defineEslintConfig } from ${JSON.stringify(sourcePath("src/tools/eslint/index.ts"))};\n\nexport default defineEslintConfig(${configArguments});\n`,
    "src/edited.ts": source,
  });

  mockCwd(project.root);

  return listAdvisoryMessages(
    await loadConfig(project.root),
    project.resolve("src/edited.ts"),
  );
}

describe("listAdvisoryMessages", () => {
  test(
    "lists info messages without a fix",
    async () => {
      const messages = await listEditedMessages(
        "",
        "const leftover = 1;\n\nconst snake_case = 2;\n\nexport const doubled = snake_case * 2;\n",
      );

      expect(messages).toEqual([
        {
          line: 1,
          column: 7,
          ruleId: "engrenage/no-unused-vars",
          message: "'leftover' is assigned a value but never used.",
          severity: "info",
        },
      ]);
    },
    binaryTimeout,
  );

  test(
    "labels warn a rule a later config object resets from info, skipping errors",
    async () => {
      const messages = await listEditedMessages(
        '{}, { rules: { "engrenage/no-unused-vars": "warn", "no-debugger": "error" } }',
        "const leftover = 1;\n\ndebugger;\n\nexport const value = 2;\n",
      );

      expect(messages).toEqual([
        {
          line: 1,
          column: 7,
          ruleId: "engrenage/no-unused-vars",
          message: "'leftover' is assigned a value but never used.",
          severity: "warn",
        },
      ]);
    },
    binaryTimeout,
  );

  test("rejects a project without the eslint dependency", async () => {
    const project = createTemporaryProject({
      "package.json": JSON.stringify({ type: "module" }),
      "engrenage.config.ts": "export default {};\n",
      "src/edited.ts": "export const value = 1;\n",
    });

    mockCwd(project.root);

    await expect(
      listAdvisoryMessages(
        await loadConfig(project.root),
        project.resolve("src/edited.ts"),
      ),
    ).rejects.toThrow(MissingEslintError);
  });
});
