import { rmSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { createBuildSources } from "#project/build/factories/createBuildSources.ts";
import { checkBuildSources } from "#project/build/operations/checkBuildSources.ts";
import { stubCommitHook } from "#tests/doubles/stubCommitHook.ts";
import { createBuiltCheckout } from "#tests/helpers/createBuiltCheckout.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { gitSourceHistory } from "#tools/git/adapters/gitSourceHistory.ts";

async function createBuild() {
  const built = await createBuiltCheckout(
    {
      "package.json": "{}\n",
      "src/a.ts": "export const a = 1;\n",
      "notes.md": "notes\n",
    },
    ["package.json", "src/a.ts"],
  );

  return {
    ...built,
    check() {
      return checkBuildSources(built.checkout.root, gitSourceHistory);
    },
  };
}

describe("build sources", () => {
  test("ignore an uncommitted edit made after the build, until it is committed", async () => {
    const { checkout, commit, check } = await createBuild();

    checkout.write("src/a.ts", "export const a = 2;\n");

    expect(await check()).toEqual({ kind: "fresh" });

    commit();

    expect(await check()).toEqual({
      kind: "outdated",
      commit: expect.any(String),
      head: expect.any(String),
    });
  });

  test("stay fresh past a commit changing no consumed source", async () => {
    const { checkout, commit, check } = await createBuild();

    checkout.write("notes.md", "more notes\n");

    commit();

    expect(await check()).toEqual({ kind: "fresh" });
  });

  test("stay fresh in the hook of another repository's commit", async () => {
    const { check } = await createBuild();

    const { checkout: committing, commit } = await createBuild();

    committing.write("src/a.ts", "export const a = 2;\n");

    commit();

    stubCommitHook(committing.root);

    expect(await check()).toEqual({ kind: "fresh" });
  });

  test("block a build made from an uncommitted source edit", async () => {
    const { checkout, build, check } = await createBuild();

    checkout.write("src/a.ts", "export const a = 2;\n");

    await build();

    expect(await check()).toEqual({
      kind: "uncommitted",
      commit: expect.any(String),
    });
  });

  test("read a record without a commit, or none, as unrecorded", async () => {
    const { checkout, check } = await createBuild();

    checkout.write(
      ".config/engrenage/build-sources.json",
      JSON.stringify({ sources: ["src/a.ts"], digest: "0" }),
    );

    expect(await check()).toEqual({ kind: "unrecorded" });

    rmSync(checkout.resolve(".config/engrenage/build-sources.json"));

    expect(await check()).toEqual({ kind: "unrecorded" });
  });

  test("record no commit outside a repository, nor anything for a failed build", async () => {
    const project = createTemporaryProject({ "src/a.ts": "" });

    const record = createBuildSources({
      root: project.root,
      inputs: ["src/a.ts"],
      history: gitSourceHistory,
    });

    await record.write();

    expect(await checkBuildSources(project.root, gitSourceHistory)).toEqual({
      kind: "unrecorded",
    });

    const { checkout, check } = await createBuild();

    const failed = createBuildSources({
      root: checkout.root,
      inputs: ["src/a.ts"],
      history: gitSourceHistory,
    });

    await failed.removePrevious();

    failed.fail();

    await failed.write();

    expect(await check()).toEqual({ kind: "unrecorded" });
  });
});
