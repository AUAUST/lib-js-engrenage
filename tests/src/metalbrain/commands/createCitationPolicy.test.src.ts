import { homedir } from "node:os";

import { describe, expect, test, vi } from "vitest";

import { createCitationPolicy } from "#metalbrain/commands";
import { workflowTimeout } from "#tests/constants.ts";
import { commitProject } from "#tests/helpers/commitProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

// @debt fixed budget for cold module loading under machine load (BL-c2ca61)
vi.setConfig({ testTimeout: workflowTimeout });

async function createPolicy(citations = "{}") {
  const { project, git } = commitProject(
    createTemporaryProject({
      "package.json": '{"type":"module"}',
      ".gitignore": "node_modules\n.env\n",
      "src/a.ts": "export {};\n",
      ".ai/scratchpad.md": "\n",
      ".config/metalbrain.mjs": `export default { citations: ${citations} };`,
    }),
  );

  git("add", "--all");

  const source = await loadOwnSource(project.root);

  return {
    root: source.root,
    ...createCitationPolicy(source),
  };
}

describe("createCitationPolicy", () => {
  test("refuses ignored, local, transient and outside paths, the tracked scratchpad included", async () => {
    const policy = await createPolicy();

    const uncitable = [
      "node_modules/x",
      ".ai/reports/run.md",
      ".ai/scratchpad.md",
      "../x",
    ];

    expect(
      await policy.findUncitablePaths([
        ...uncitable,
        ".env",
        "src/a.ts",
        "src/new.ts",
      ]),
    ).toEqual(uncitable);
  });

  test("adjusts the set by the transient and lasting lists", async () => {
    const policy = await createPolicy(
      '{ transient: { append: "notes/" }, lasting: ["node_modules/kept"] }',
    );

    expect(
      await policy.findUncitablePaths([
        ".env",
        "node_modules/kept",
        "notes/x.md",
        ".ai/scratchpad.md",
      ]),
    ).toEqual([".env", "notes/x.md", ".ai/scratchpad.md"]);

    expect(await policy.isLasting("node_modules/kept")).toBe(true);

    expect(await policy.isLasting(".env")).toBe(false);
  });

  test("names the spans of a text citing an uncitable path, as they read", async () => {
    const policy = await createPolicy();

    expect(
      await policy.findUncitableCitations(
        [
          "Run `node_modules/.bin/x:12`, see `` .ai/reports/run.md:3-9 ``,",
          "`src/a.ts:12`, `node_modules/*`, `node_modules` and `.ai/scratchpad.md`.",
          "",
          "```sh",
          "cat `../x`",
          "```",
        ].join("\n"),
      ),
    ).toEqual([
      "node_modules/.bin/x:12",
      ".ai/reports/run.md:3-9",
      ".ai/scratchpad.md",
    ]);
  });

  test("accepts a span outside the project, but for an absolute path of this machine", async () => {
    const policy = await createPolicy();

    const local = [`${policy.root}/src/a.ts:3`, `${homedir()}/notes.md`];

    const accepted = [
      "/debugging",
      "/api/users",
      "../utils/x.ts",
      "~/.zshrc",
      "/usr/bin/env",
    ];

    expect(
      await policy.findUncitableCitations(
        [...accepted, ...local].map((span) => `\`${span}\``).join(" "),
      ),
    ).toEqual(local);
  });
});
