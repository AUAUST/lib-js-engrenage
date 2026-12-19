import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { createCitationPolicy } from "#tools/metalbrain/adapters/createCitationPolicy.ts";

async function createPolicy(citations = "{}") {
  const { project, git } = await createGitRepository(
    {
      "package.json": '{"type":"module"}',
      ".gitignore": "node_modules\n.env\n",
      "src/a.ts": "export {};\n",
      ".ai/scratchpad.md": "\n",
      "engrenage.config.ts": `export default { agents: { citations: ${citations} } };`,
    },
    [],
  );

  git("add", "--all");

  return createCitationPolicy(await loadConfig(project.root));
}

describe("createCitationPolicy", () => {
  test("refuses ignored, local, transient and outside paths, the tracked scratchpad included", async () => {
    const policy = await createPolicy();

    const uncitable = [
      "node_modules/x",
      ".env",
      ".ai/reports/run.md",
      ".ai/scratchpad.md",
      "../x",
    ];

    expect(
      await policy.findUncitablePaths([...uncitable, "src/a.ts", "src/new.ts"]),
    ).toEqual(uncitable);
  });

  test("adjusts the set by the transient and lasting lists", async () => {
    const policy = await createPolicy(
      '{ transient: { append: "notes/" }, lasting: [".env"] }',
    );

    expect(
      await policy.findUncitablePaths([
        ".env",
        "notes/x.md",
        ".ai/scratchpad.md",
      ]),
    ).toEqual(["notes/x.md", ".ai/scratchpad.md"]);
  });

  test("names the spans of a text citing an uncitable path, as they read", async () => {
    const policy = await createPolicy();

    expect(
      await policy.findUncitableCitations(
        [
          "Run `node_modules/.bin/x:12`, see `` .ai/reports/run.md:3-9 ``,",
          "`src/a.ts:12`, `node_modules/*`, `node_modules`, .env and `.env`.",
          "",
          "```sh",
          "cat `../x`",
          "```",
        ].join("\n"),
      ),
    ).toEqual(["node_modules/.bin/x:12", ".ai/reports/run.md:3-9", ".env"]);
  });
});
