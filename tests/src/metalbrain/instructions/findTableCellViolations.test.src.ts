import { describe, expect, test } from "vitest";

import { checkOwnProject } from "#tests/helpers/checkOwnProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

function words(count: number) {
  return Array.from({ length: count }, () => "word").join(" ");
}

async function check(cell: string) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({ name: "project", type: "module" }),
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"] };',
    "src/index.ts": "",
    ".claude/rules/x.md": ["# X", "", "| A |", "| - |", `| ${cell} |`, ""].join(
      "\n",
    ),
  });

  await checkOwnProject(project.root, "table-cells");
}

describe("findTableCellViolations", () => {
  test("fails on a cell of 26 words, naming its file, line and count", async () => {
    const result = check(words(26));

    await expect(result).rejects.toThrow(".claude/rules/x.md:5");

    await expect(result).rejects.toThrow("holds 26 words");
  });

  test("passes on a cell of 25 words plus a code span", async () => {
    await expect(
      check(`${words(25)} \`not counted\``),
    ).resolves.toBeUndefined();
  });
});
