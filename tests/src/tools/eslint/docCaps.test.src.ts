import { fileURLToPath } from "node:url";

import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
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
    "report a doc up to the overrun at info and past it at warn, by position, in every enforced environment",
    async () => {
      const project = createTemporaryProject({
        "package.json": JSON.stringify({
          name: "library",
          type: "module",
          devDependencies: { eslint: "*", vitest: "*" },
          imports: { "#project/*": "./src/project/*.ts" },
        }),
        "engrenage.config.ts": 'export default { preset: "library", docs: { budgets: { helper: { declaration: 4, member: 2 } } }, src: { structure: { layers: ["project"] } } };\n',
        "tsconfig.json": JSON.stringify({
          extends: sourcePath("data/tsconfig/base.json"),
          include: ["src", "tests"],
        }),
        "eslint.config.ts": `import { defineEslintConfig } from ${JSON.stringify(sourcePath("src/tools/eslint/index.ts"))};\n\nexport default defineEslintConfig();\n`,
        "src/project/feature/utils/measured.ts": "/**\n * word word word word word word word word\n */\nfunction atOverrun(): void {}\n\n/**\n * word word word word word word word word word\n */\nfunction pastOverrun(): void {}\n\n/**\n * word word word word\n */\ninterface Within {\n  /**\n   * word word word\n   */\n  value: number;\n}\n\n/**\n * word word word word word word\n */\nexport default atOverrun;\n",
        "tests/helpers/measured.ts": "/**\n * word word word word word word word word word\n */\nexport function measured(): void {}\n",
      });

      mockCwd(project.root);

      const config = await loadConfig(project.root);

      async function listCapMessages(file: string) {
        const messages = await listAdvisoryMessages(
          config,
          project.resolve(file),
        );

        return messages
          .filter(({ ruleId }) => {
            return (
              ruleId === "engrenage/doc-length" ||
              ruleId === "engrenage/doc-overrun"
            );
          })
          .map(({ ruleId, line, message }) => {
            return {
              ruleId,
              line,
              message,
            };
          });
      }

      expect(
        await listCapMessages("src/project/feature/utils/measured.ts"),
      ).toEqual([
        {
          ruleId: "engrenage/doc-length",
          line: 1,
          message: over("atOverrun", 8, "declaration", 4),
        },
        {
          ruleId: "engrenage/doc-overrun",
          line: 6,
          message: over("pastOverrun", 9, "declaration", 4),
        },
        {
          ruleId: "engrenage/doc-length",
          line: 15,
          message: over("value", 3, "member", 2),
        },
        {
          ruleId: "engrenage/doc-length",
          line: 21,
          message: over("default", 6, "declaration", 4),
        },
      ]);

      expect(await listCapMessages("tests/helpers/measured.ts")).toEqual([
        {
          ruleId: "engrenage/doc-overrun",
          line: 1,
          message: over("measured", 9, "declaration", 4),
        },
      ]);
    },
    binaryTimeout,
  );
});
