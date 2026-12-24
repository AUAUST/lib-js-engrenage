import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { createConfigLinter } from "#tests/helpers/createConfigLinter.ts";

import eslintConfig from "../../../eslint.config.ts";

const root = fileURLToPath(new URL("../../../", import.meta.url));

const lint = createConfigLinter(
  root,
  await eslintConfig,
  "tooling/entry-imports",
);

const engrenage = "src/workflows/gate/value.ts";

test.each([
  `import { formatRecordTree } from "#metalbrain/kinds";`,
  `import type { SourceComment } from "#metalbrain/debt";`,
  `import { debtMarker } from "#metalbrain/debt/constants";`,
  `const { formatRecordTree } = await import("#metalbrain/kinds");`,
  `export { formatRecordTree } from "#metalbrain/kinds";`,
])("engrenage may use what a package entry exports: %s", async (source) => {
  expect(await lint(join(root, engrenage), source)).toEqual([]);
});

test.each([
  [
    `import { findRecordKind } from "#metalbrain/kinds";`,
    "Export `findRecordKind`",
  ],
  [
    `const { findRecordKind } = await import("#metalbrain/kinds");`,
    "Export `findRecordKind`",
  ],
  [
    `export { findRecordKind } from "#metalbrain/kinds";`,
    "Export `findRecordKind`",
  ],
  [`import * as kinds from "#metalbrain/kinds";`, "Name what"],
  [`const kinds = await import("#metalbrain/kinds");`, "Name what"],
  [`export * from "#metalbrain/kinds";`, "Name what"],
  [
    `import type { AgentRuntime } from "#metalbrain/runtimes/ports";`,
    "No package entry exports `#metalbrain/runtimes/ports`",
  ],
  [
    `import { formatLogEntryLine } from "#metalbrain/logs";`,
    "No package entry exports `#metalbrain/logs`",
  ],
  [
    `import { createMetalbrain } from "#bin/metalbrain";`,
    "No package entry exports `#bin/metalbrain`",
  ],
])(
  "engrenage may use nothing else of metalbrain: %s",
  async (source, refusal) => {
    expect(await lint(join(root, engrenage), source)).toEqual([
      expect.stringContaining(refusal),
    ]);
  },
);

test("metalbrain uses its own modules, and its executable its program", async () => {
  const internal = `import { findRecordKind } from "#metalbrain/kinds";`;

  expect(await lint(join(root, "bin/metalbrain/value.ts"), internal)).toEqual(
    [],
  );

  const executable = join(root, "bin/metalbrain/executable.ts");

  expect(
    await lint(
      executable,
      `import { createMetalbrain } from "#bin/metalbrain";`,
    ),
  ).toEqual([]);

  expect(await lint(executable, internal)).toHaveLength(1);
});
