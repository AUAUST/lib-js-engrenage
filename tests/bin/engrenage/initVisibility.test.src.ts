import "#bin/engrenage/actions/init.ts";

import { readdirSync } from "node:fs";

import { describe, expect, test, vi } from "vitest";

import { sort } from "@auaust/toolkit/array";
import { toPromise } from "@auaust/toolkit/async";

import { mockCwd } from "#tests/doubles/mockCwd.ts";
import { answerSelect } from "#tests/helpers/answerSelect.ts";
import { createSetupProject } from "#tests/helpers/createSetupProject.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { useInitProgram } from "#tests/helpers/useInitProgram.ts";

import * as prompts from "#workflows/init/operations/createPrompter.ts";

vi.mock(import("#tools/pnpm/operations/resolveLatestPnpm.ts"), () => {
  return {
    resolveLatestPnpm: () => toPromise(readTestPnpmVersions().latest),
  };
});

const visibilityQuestion = "Who can install the package?";

const { run } = useInitProgram();

describe("engrenage init visibility", () => {
  test("writes the public visibility and no license grant of a scoped library answering public", async () => {
    const project = createSetupProject({
      "package.json": '{\n  "name": "@scope/library",\n  "type": "module"\n}\n',
    });

    const prompter = {
      ...prompts.createPrompter({ yes: true }),
      select: answerSelect(visibilityQuestion, "public"),
    };

    const select = vi.spyOn(prompter, "select");

    vi.spyOn(prompts, "createPrompter").mockReturnValue(prompter);

    await run("init", "--yes");

    expect(select).toHaveBeenCalledWith(
      visibilityQuestion,
      ["public", "private"],
      "private",
    );

    expect(project.read(".config/engrenage.ts")).toContain(
      'visibility: "public"',
    );

    expect(JSON.parse(project.read("package.json"))).toMatchObject({
      name: "@scope/library",
      license: "UNLICENSED",
      publishConfig: {
        access: "public",
      },
    });
  });

  test.each([
    {
      state: "without a config",
      files: {},
      wayOut: '`"publishConfig": { "access": "public" }` in package.json',
    },
    {
      state: "whose config states no visibility",
      files: {
        "engrenage.config.ts": 'export default { preset: "library" };\n',
      },
      wayOut: '`visibility: "public"` in engrenage.config.ts',
    },
  ])(
    "fails on an unscoped library $state, naming the ways out and changing no file",
    async ({ files, wayOut }) => {
      const packageJson = '{\n  "name": "library",\n  "type": "module"\n}\n';

      const project = createSetupProject({
        "package.json": packageJson,
        ...files,
      });

      const before = sort(readdirSync(project.root));

      const failure = await run("init", "--yes").catch(String);

      expect(failure).toContain("The package library is unscoped");
      expect(failure).toContain("scope its `name` in package.json");
      expect(failure).toContain(wayOut);

      expect(sort(readdirSync(project.root))).toEqual(before);
      expect(project.read("package.json")).toBe(packageJson);
    },
  );

  test("leaves an empty directory empty when its name cannot be private", async () => {
    const project = createTemporaryProject({});

    mockCwd(project.root);

    await expect(run("init", "--yes")).rejects.toThrow("is unscoped");

    expect(readdirSync(project.root)).toEqual([]);
  });

  test("sets up an unscoped library whose manifest states it public", async () => {
    const project = createSetupProject({
      "package.json": JSON.stringify({
        name: "library",
        type: "module",
        publishConfig: { access: "public" },
      }),
    });

    await run("init", "--yes");

    expect(process.exitCode ?? 0).toBe(0);

    expect(project.read(".config/engrenage.ts")).toContain(
      'visibility: "public"',
    );
  });

  test("asks no visibility of an other project", async () => {
    const project = createSetupProject({
      "package.json": '{\n  "name": "project",\n  "type": "module"\n}\n',
    });

    const prompter = {
      ...prompts.createPrompter({ yes: true }),
      select: answerSelect("What kind of project is this?", "other"),
    };

    const select = vi.spyOn(prompter, "select");

    vi.spyOn(prompts, "createPrompter").mockReturnValue(prompter);

    await run("init", "--yes");

    expect(select).not.toHaveBeenCalledWith(
      visibilityQuestion,
      expect.anything(),
      expect.anything(),
    );

    expect(project.read(".config/engrenage.ts")).not.toContain("visibility");

    expect(JSON.parse(project.read("package.json"))).toMatchObject({
      private: true,
      license: "UNLICENSED",
    });
  });
});
