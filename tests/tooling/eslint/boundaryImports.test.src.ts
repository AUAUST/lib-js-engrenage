import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { ESLint } from "eslint";
import { expect, test } from "vitest";

import eslintConfig from "../../../eslint.config.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const rule = "tooling/boundary-imports";

const eslint = new ESLint({
  cwd: root,
  overrideConfigFile: true,
  overrideConfig: [
    ...(await eslintConfig),
    {
      languageOptions: {
        parserOptions: { projectService: false },
      },
    },
  ],
  ruleFilter: ({ ruleId }) => ruleId === rule,
});

async function lint(directory: string, source: string) {
  const [result] = await eslint.lintText(source, {
    filePath: join(root, "src", directory, "value.ts"),
  });

  return (result?.messages ?? []).map(({ message }) => message);
}

test.each([
  ["batiment", "batiment", "#foundation/filesystem"],
  ["metalbrain/records", "metalbrain", "#project/config"],
  ["foundation/blocks", "grammaire", "node:fs"],
  ["foundation/filesystem", "foundation/filesystem", "#foundation/json"],
  ["nexus/extensions", "nexus", "#foundation/filesystem"],
  ["foundation/options", "nexus", "node:fs"],
  ["foundation/config", "nexus", "#foundation/json"],
])(
  "%s stays within the %s boundary's imports",
  async (directory, boundary, specifier) => {
    const refusal = expect.stringContaining(
      `The \`${boundary}\` boundary does not list \`${specifier}\``,
    );

    expect(
      await lint(directory, `import type { Value } from "${specifier}";\n`),
    ).toEqual([refusal]);

    expect(
      await lint(directory, `const value = await import("${specifier}");\n`),
    ).toEqual([refusal]);

    expect(
      await lint(
        directory,
        `import type { File } from "#types";\nimport { value } from "#${directory}/value.ts";\n`,
      ),
    ).toEqual([]);
  },
);
