import { writeFileSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";

describe("runGate", { timeout: measuredTimeout({ secondsAlone: 2.8 }) }, () => {
  test("rejects local additions and modifications, but accepts deletions", async () => {
    const { project, git, commit } = await createGateRepository(undefined, [
      "prettier",
      "typescript",
      "@auaust/metalbrain",
    ]);

    project.write(".ai/issues/1.md", "draft\n");
    project.write(".ai/reports/1.md", "report\n");
    project.write(".env.local", "SECRET=value\n");

    expect(git("status", "--porcelain", "--", ".ai/reports/")).toContain(
      ".ai/reports/",
    );

    git("add", "--force", ".ai/issues/1.md", ".env.local");
    git("add", ".ai/reports/1.md");

    const config = await loadConfig(project.root);

    const options = { mode: "staged", audience: "everyone" } as const;

    const { failures } = await runGate(config, options);

    expect(failures).toEqual([
      {
        step: "local files",
        output: expect.stringContaining(".ai/issues/1.md"),
      },
    ]);

    expect(failures[0]?.output).toContain(".env.local");
    expect(failures[0]?.output).toContain(".ai/reports/1.md");
    expect(failures[0]?.output).toContain("git restore --staged");
    expect(failures[0]?.output).toContain("git rm --cached");

    commit("fixture");

    project.write(".ai/issues/1.md", "modified\n");
    project.write(".ai/reports/1.md", "modified\n");

    git("add", ".ai/issues/1.md", ".ai/reports/1.md");

    const modified = (await runGate(config, options)).failures[0]?.output;

    expect(modified).toContain(".ai/issues/1.md");
    expect(modified).toContain(".ai/reports/1.md");

    git("rm", "--force", ".ai/issues/1.md", ".ai/reports/1.md", ".env.local");

    expect(await runGate(config, options)).toMatchObject({
      failures: [],
      warnings: [],
    });
  });

  test("allows an excluded draft and replaces gitignore defaults with an array", async () => {
    const { project, git } = await createGateRepository(undefined, [
      "prettier",
      "typescript",
      "@auaust/metalbrain",
    ]);

    project.write(
      "engrenage.config.ts",
      'export default { git: { local: { files: { exclude: ".ai/issues/" } } } };\n',
    );

    project.write(".ai/issues/1.md", "draft\n");

    git("add", ".ai/issues/1.md");

    const options = { mode: "staged", audience: "everyone" } as const;

    expect(
      await runGate(await loadConfig(project.root), options),
    ).toMatchObject({
      failures: [],
      warnings: [],
    });

    project.write(
      "engrenage.config.ts",
      'export default { git: { local: { files: ["x"] } } };\n',
    );

    project.write(".env.local", "SECRET=value\n");

    git("add", "--force", ".env.local");
    loadConfig.refresh(project.root);

    expect(
      await runGate(await loadConfig(project.root), options),
    ).toMatchObject({
      failures: [],
      warnings: [],
    });

    project.write("x", "local\n");

    git("add", "x");

    expect(
      (await runGate(await loadConfig(project.root), options)).failures[0]
        ?.output,
    ).toContain("x");
  });

  test("everyone formats and restages the staged files, skipping agent steps, stamps and warnings", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", 'export const value: number = "text"\n');

    git("add", "src/index.ts");

    expect(
      await runGate(await loadConfig(project.root), {
        mode: "staged",
        audience: "everyone",
      }),
    ).toMatchObject({ failures: [], warnings: [] });

    expect(git("show", ":src/index.ts")).toBe(
      'export const value: number = "text";\n',
    );

    expect(git("diff", "--name-only")).toBe("");

    expect(
      await (await loadConfig(project.root)).context.filesystem.exists(".runs"),
    ).toBe(false);
  });

  test("everyone fails a partially staged file before formatting it", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2\n");

    git("add", "src/index.ts");
    project.write("src/index.ts", "export const value: number = 3\n");

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "staged",
      audience: "everyone",
    });

    expect(failures).toEqual([
      {
        step: "staging",
        output: expect.stringContaining("src/index.ts"),
      },
    ]);

    expect(project.read("src/index.ts")).toBe(
      "export const value: number = 3\n",
    );
  });

  test("fails a partially staged file before any fix", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2\n");

    git("add", "src/index.ts");

    writeFileSync(
      project.resolve("src/index.ts"),
      "export const value: number = 3\n",
    );

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "staged",
    });

    expect(failures).toEqual([
      {
        step: "staging",
        output: expect.stringContaining("src/index.ts"),
      },
    ]);

    expect(project.read("src/index.ts")).toBe(
      "export const value: number = 3\n",
    );
  });

  test("fails a tree edited during verification, but not for a local draft", async () => {
    const { project, git } = await createGateRepository([
      "test -f .runs-edited || { touch .runs-edited; echo 'export const other = 3;' >> src/index.ts; }",
      "mkdir -p .ai/issues && echo draft > .ai/issues/2.md && echo run >> .runs",
    ]);

    project.write("src/index.ts", "export const value: number = 2;\n");

    const config = await loadConfig(project.root);

    const { failures } = await runGate(config, { mode: "worktree" });

    expect(failures).toEqual([
      {
        step: "verification",
        output: expect.stringContaining("src/index.ts"),
      },
    ]);

    expect(await runGate(config, { mode: "worktree" })).toMatchObject({
      failures: [],
      warnings: [],
    });

    git("add", "src/index.ts");

    expect(await runGate(config, { mode: "staged" })).toMatchObject({
      failures: [],
      warnings: [],
    });

    expect(project.read(".runs")).toBe("run\nrun\n");
  });

  test(
    "commits the staged record while it changes during every stage, but fails once it is staged again",
    { timeout: measuredTimeout({ secondsAlone: 7 }) },
    async () => {
      const { project, git } = await createGateRepository(
        [
          "echo 'entries: [] # command' > .ai/friction.yml && mkdir -p .ai/reports && echo draft > .ai/reports/1.md && echo 'entries: []' > .ai/missing.yml",
          "test ! -f .runs-stage || git add .ai/friction.yml",
        ],
        ["prettier", "typescript", "@auaust/metalbrain"],
      );

      project.write("src/index.ts", "export const value: number = 2\n");
      project.write(".ai/friction.yml", "entries: [] # staged\n");

      git("add", "src/index.ts", ".ai/friction.yml");

      project.write(".ai/friction.yml", "entries: [] # waiting\n");

      const config = await loadConfig(project.root);

      expect(await runGate(config, { mode: "staged" })).toMatchObject({
        failures: [],
      });

      expect(git("show", ":.ai/friction.yml")).toBe("entries: [] # staged\n");

      expect(git("show", ":src/index.ts")).toBe(
        "export const value: number = 2;\n",
      );

      expect(git("diff", "--cached", "--name-only")).toBe(
        ".ai/friction.yml\nsrc/index.ts\n",
      );

      project.write(".runs-stage", "");
      project.write("src/index.ts", "export const value: number = 3;\n");

      git("add", "src/index.ts");

      expect((await runGate(config, { mode: "staged" })).failures).toEqual([
        {
          step: "verification",
          output: expect.stringContaining(".ai/friction.yml"),
        },
      ]);
    },
  );
});
