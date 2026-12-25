import { describe, expect, test } from "vitest";

import { checkOwnProject } from "#tests/helpers/checkOwnProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

async function check(
  body: string,
  files: Record<string, string> = {},
  config = `{ preferred: ["claude"] }`,
) {
  const project = createTemporaryProject({
    "package.json": JSON.stringify({
      name: "project",
      type: "module",
      repository: "github:acme/consumer",
    }),
    ".config/metalbrain.mjs": `export default ${config};`,
    "src/index.ts": "",
    "notes.md": body,
    "AGENTS.md": [
      "# AGENTS.md",
      "",
      "<!-- @reference ./notes.md -->",
      "",
      body,
      "",
      "<!-- @end -->",
      "",
    ].join("\n"),
    ...files,
  });

  await checkOwnProject(project.root, "fragment-files");
}

describe("findMissingFragmentFiles", () => {
  test("fails on a missing mentioned file, naming the reference and the path, and passes once it exists", async () => {
    const body = "Read `.ai/notes/plan.md` first.";

    const result = check(body);

    await expect(result).rejects.toThrow("./notes.md");

    await expect(result).rejects.toThrow(".ai/notes/plan.md");

    await expect(
      check(body, { ".ai/notes/plan.md": "" }),
    ).resolves.toBeUndefined();
  });

  test("passes on placeholders, directories and fenced paths", async () => {
    await expect(
      check(
        [
          "Draft `.ai/issues/<n>.draft.md` under `.claude/rules/`.",
          "",
          "```",
          ".ai/x/y.md",
          "```",
        ].join("\n"),
      ),
    ).resolves.toBeUndefined();
  });

  test("names the command installing a missing default rule of an active extension", async () => {
    await expect(
      check(
        "Read `.claude/rules/issue-drafts.md` first.",
        {},
        `{ preferred: ["claude"], github: { repository: "acme/consumer", planning: true } }`,
      ),
    ).rejects.toThrow(
      ".claude/rules/issue-drafts.md, the default rule pnpm metalbrain agents rules add issue-drafts installs",
    );
  });
});
