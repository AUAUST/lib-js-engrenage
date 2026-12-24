import { expect, test } from "vitest";

import { gitReader } from "#metalbrain/planning";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { runGit } from "#tests/helpers/runGit.ts";
import { gitReader as engrenageReader } from "#tools/github";

function createCheckout(manifest: { readonly repository?: string }) {
  const { root } = createTemporaryProject({
    "package.json": JSON.stringify(manifest),
  });

  runGit(root, "init", "--quiet");

  runGit(root, "remote", "add", "origin", "git@github.com:origin/app.git");

  return root;
}

test("metalbrain reads the current repository from the origin, engrenage from package.json first", async () => {
  const root = createCheckout({ repository: "github:manifest/app" });

  await expect(gitReader.readRepository(root)).resolves.toBe("origin/app");

  await expect(engrenageReader.readRepository(root)).resolves.toBe(
    "manifest/app",
  );

  await expect(
    engrenageReader.readRepository(createCheckout({})),
  ).resolves.toBe("origin/app");
});

test("a revision naming no commit reads as none", async () => {
  const root = createCheckout({});

  await expect(gitReader.readCommit(root, "HEAD")).resolves.toBeUndefined();

  await expect(gitReader.listIssueCommits(root, "HEAD")).resolves.toEqual([]);
});

test("a content is diffed against the file on disk", async () => {
  const root = createCheckout({});

  await expect(gitReader.diffContent(root, "package.json", "{}")).resolves.toBe(
    "",
  );

  await expect(
    gitReader.diffContent(root, "package.json", "[]"),
  ).resolves.toContain("+[]");

  await expect(gitReader.isCheckout(root)).resolves.toBe(true);

  await expect(
    gitReader.isCheckout(createTemporaryProject({}).root),
  ).resolves.toBe(false);
});
