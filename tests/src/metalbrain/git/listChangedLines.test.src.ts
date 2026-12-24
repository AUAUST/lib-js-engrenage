import { describe, expect, test } from "vitest";

import { listChangedLines } from "#metalbrain/git/operations/listChangedLines.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";

describe("listChangedLines", () => {
  test("lists the lines changed against a base and untracked files as wholly new, leaving unchanged files out", async () => {
    const { project, git, commit } = await createGitRepository(
      {
        "package.json": '{"type":"module"}',
        "changed.md": "one\ntwo\nthree\n",
        "same.md": "same\n",
      },
      [],
    );

    project.write("changed.md", "one\n+++ two\nthree\nfour\n");
    project.write("new.md", "new\n");

    const files = ["changed.md", "same.md", "new.md"];

    expect(
      await listChangedLines(project.root, { base: "HEAD", files }),
    ).toEqual([
      { file: "changed.md", lines: new Set([2, 4]) },
      { file: "new.md" },
    ]);

    const base = git("rev-parse", "HEAD").trim();

    commit("change");

    expect(
      await listChangedLines(project.root, { base: "HEAD", files }),
    ).toEqual([]);

    expect(
      await listChangedLines(project.root, { base, files: ["changed.md"] }),
    ).toEqual([{ file: "changed.md", lines: new Set([2, 4]) }]);
  });
});
