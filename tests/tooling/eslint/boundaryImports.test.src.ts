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
    filePath: join(root, directory, "value.ts"),
  });

  return (result?.messages ?? []).map(({ message }) => message);
}

test.each([
  ["src/batiment", "batiment", "#foundation/filesystem"],
  ["bin/batiment/actions", "bin/batiment", "#project/structure"],
  ["src/metalbrain/records", "metalbrain", "#project/config"],
  ["src/foundation/blocks", "grammaire", "node:fs"],
  ["src/foundation/filesystem", "foundation/filesystem", "#foundation/json"],
  ["src/nexus/extensions", "nexus", "#foundation/filesystem"],
  ["src/foundation/options", "nexus", "node:fs"],
  ["src/foundation/config", "nexus", "#foundation/json"],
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
        `import { values } from "@auaust/toolkit/object";\nimport { value } from "#${directory.replace(/^src\//, "")}/value.ts";\n`,
      ),
    ).toEqual([]);
  },
);
