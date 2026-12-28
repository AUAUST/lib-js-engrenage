import { cp } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { expect, test } from "vitest";

import { checkProject } from "@auaust/metalbrain/hosting/v1";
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

  await expect(
    checkProject(project, { checks: ["table-cells"] }),
  ).resolves.toEqual([]);

  await filesystem.write(
    ".claude/rules/long.md",
    `| A |\n| - |\n| ${repeat("word ", 26)}|\n`,
  );

  await expect(
    checkProject(project, { checks: ["table-cells"] }),
  ).resolves.toHaveLength(1);
});
