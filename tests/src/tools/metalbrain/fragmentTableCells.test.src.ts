import { cp } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { checkProject, type CheckFailure } from "@auaust/metalbrain/hosting/v1";
import { filter } from "@auaust/toolkit/array";
import { repeat } from "@auaust/toolkit/string";

import { createHostedProject } from "#tests/helpers/createHostedProject.ts";
import { openOwnProject } from "#tests/helpers/openOwnProject.ts";

const shippedData = fileURLToPath(
  new URL("../../../../data/metalbrain", import.meta.url),
);

test("no cell of a shipped fragment exceeds the table cell limit", async () => {
  const { root, resolve } = createHostedProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": "export default {};",
  });

  await cp(shippedData, resolve(".claude/rules"), { recursive: true });

  const { project, filesystem } = await openOwnProject(root, ["claude"]);

  async function findLongCells(): Promise<readonly CheckFailure[]> {
    const failures = await checkProject(project);

    return filter(failures, ({ check }) => check === "table-cells");
  }

  expect(await findLongCells()).toEqual([]);

  await filesystem.write(
    ".claude/rules/long.md",
    `| A |\n| - |\n| ${repeat("word ", 26)}|\n`,
  );

  expect(await findLongCells()).toHaveLength(1);
});
