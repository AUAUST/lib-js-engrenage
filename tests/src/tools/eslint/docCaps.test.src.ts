import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { binaryTimeout } from "#tests/helpers/binaryTimeout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { listAdvisoryMessages } from "#tools/eslint/operations/listAdvisoryMessages.ts";

function sourcePath(path: string): string {
  return fileURLToPath(new URL(`../../../../${path}`, import.meta.url));
}

function over(
  name: string,
  count: number,
  position: string,
  cap: number,
): string {
  return `Doc of \`${name}\` runs ${count} words; a helper ${position} gets ${cap}. Keep only what the signature cannot state.`;
}

describe("docs.docLength and docs.docOverrun", () => {
  test(
    "report a doc up to the overrun at info and past it at warn, by position",
    async () => {
      const project = createTemporaryProject({
        "package.json": JSON.stringify({
          name: "library",
          type: "module",
          devDependencies: { eslint: "*" },
          imports: { "#project/*": "./src/project/*.ts" },
        }),
        "engrenage.config.ts": 'export default { preset: "library", docs: { budgets: { helper: { declaration: 4, member: 2 } } }, src: { structure: { layers: ["project"] } } };\n',
        "tsconfig.json": JSON.stringify({
          extends: sourcePath("data/tsconfig/base.json"),
          include: ["src"],
        }),
        "eslint.config.ts": `import { defineEslintConfig } from ${JSON.stringify(sourcePath("src/tools/eslint/index.ts"))};\n\nexport default defineEslintConfig();\n`,
        "src/project/feature/utils/measured.ts": "/**\n * word word word word word word word word\n */\nfunction atOverrun(): void {}\n\n/**\n * word word word word word word word word word\n */\nfunction pastOverrun(): void {}\n\n/**\n * word word word word\n */\ninterface Within {\n  /**\n   * word word word\n   */\n  value: number;\n}\n",
      });

      mockCwd(project.root);

      const config = await loadConfig(project.root);

      const messages = await listAdvisoryMessages(
        config,
        project.resolve("src/project/feature/utils/measured.ts"),
      );

      expect(
        messages
          .filter(({ ruleId }) => {
            return (
              ruleId === "auaust/doc-length" || ruleId === "auaust/doc-overrun"
            );
          })
          .map(({ ruleId, line, message }) => {
            return {
              ruleId,
              line,
              message,
            };
          }),
      ).toEqual([
        {
          ruleId: "auaust/doc-length",
          line: 1,
          message: over("atOverrun", 8, "declaration", 4),
        },
        {
          ruleId: "auaust/doc-overrun",
          line: 6,
          message: over("pastOverrun", 9, "declaration", 4),
        },
        {
          ruleId: "auaust/doc-length",
          line: 15,
          message: over("value", 3, "member", 2),
        },
      ]);
    },
    binaryTimeout,
  );
});
