import { describe, expect, test } from "vitest";

import { find, flatMap, last, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { settleChanges } from "#project/sync/operations/settleChanges.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { readTestPnpmVersions } from "#tests/helpers/readTestPnpmVersions.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";

describe("runGate", { timeout: measuredTimeout({ secondsAlone: 3.9 }) }, () => {
  test("rewrites, re-stages and passes an unformatted staged file", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2\n");

    git("add", "src/index.ts");

    const {
      failures,
      checked,
      timings,
    } = await runGate(await loadConfig(project.root), { mode: "staged" });

    expect(failures).toEqual([]);

    expect(checked).toEqual({ scope: 1, reused: false });

    expect(map(timings.groups, ({ name }) => name)).toEqual([
      "local",
      "generate",
      "fixes",
      "checks",
      "commands",
      "warnings",
      "tree",
    ]);

    expect(
      find(timings.groups, ({ name }) => name === "checks")?.steps,
    ).toContainEqual({ name: "typecheck", duration: expect.any(Number) });

    expect(map(last(timings.groups)?.steps ?? [], ({ name }) => name)).toEqual([
      "staging",
      "identity",
      "verification",
      "stamp",
    ]);

    expect(
      performance.getEntriesByName("gate:checks:typecheck"),
    ).not.toHaveLength(0);

    expect(last(performance.getEntriesByName("gate"))?.duration).toBeCloseTo(
      timings.duration,
      0,
    );

    expect(project.read("src/index.ts")).toBe(
      "export const value: number = 2;\n",
    );

    expect(git("diff", "--name-only")).toBe("");

    expect(git("show", ":src/index.ts")).toBe(
      "export const value: number = 2;\n",
    );
  });

  test("fails a staged type error under typecheck", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", 'export const value: number = "text";\n');

    git("add", "src/index.ts");

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "staged",
    });

    expect(map(failures, ({ step }) => step)).toEqual(["typecheck"]);

    expect(failures[0]?.output).toContain("src/index.ts(1,14): error TS2322");
  });

  test("warns that nothing was checked when only unstaged changes exist", async () => {
    const { project } = await createGateRepository();

    project.write("src/index.ts", 'export const value: number = "text";\n');

    const {
      failures,
      warnings,
      checked,
    } = await runGate(await loadConfig(project.root), { mode: "staged" });

    expect(failures).toEqual([]);

    expect(checked.scope).toBe(0);

    expect(warnings).toEqual([
      {
        step: "staging",
        output: expect.stringMatching(/--worktree[^\n]*\nsrc\/index\.ts$/u),
      },
    ]);
  });

  test("fails a staged import cycle under batiment map --check", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/a.ts", 'export { b } from "./b.ts";\n');
    project.write("src/b.ts", 'export { a } from "./a.ts";\n');

    git("add", "src");

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "staged",
    });

    expect(map(failures, ({ step }) => step)).toContain("batiment map --check");

    expect(
      find(failures, ({ step }) => step === "batiment map --check")?.output,
    ).toContain("src/a.ts -> src/b.ts -> src/a.ts");
  });

  test("fails the batiment map step with one line per unclassified directory under strict", async () => {
    const { project, git } = await createGateRepository();

    project.write("tests/nowhere/a.test.ts", "export {};\n");

    git("add", "tests");

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "staged",
    });

    expect(
      find(failures, ({ step }) => step === "batiment map --check")?.output,
    ).toBe("tests/nowhere  unclassified (unknown root key)");
  });

  test("fails a staged outdated synced file under sync --check without rewriting it", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/tsconfig.json", "{}\n");

    git("add", "src/tsconfig.json");

    const config = await loadConfig(project.root);

    const { failures } = await runGate(config, {
      mode: "staged",
    });

    expect(
      find(failures, ({ step }) => {
        return step === "sync --check";
      })?.output,
    ).toContain("outdated: src/tsconfig.json");

    expect(project.read("src/tsconfig.json")).toBe("{}\n");

    expect(await config.context.filesystem.read("src/tsconfig.json")).toBe(
      "{}\n",
    );
  });

  test("fails the gate with the output of a contributed check", async () => {
    const { project } = await createGateRepository();

    project.write(
      "engrenage.config.ts",
      `export default {
  environments: { src: { execution: { syntax: "2026-10" } } },
  extensions: [
    {
      name: "gate-fixture",
      contributes: {
        "gate.steps": [
          {
            name: "fixture",
            stage: "checks",
            audience: "agents",
            async load() {
              return async () => ({ ok: false, output: "fixture failed" });
            },
          },
        ],
      },
    },
  ],
};
`,
    );

    project.write("src/index.ts", "export const value: number = 2;\n");

    loadConfig.refresh(project.root);

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "worktree",
    });

    expect(failures).toEqual([{ step: "fixture", output: "fixture failed" }]);
  });

  test("checks the whole project without fixing an unformatted file", async () => {
    const { project } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2\n");

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "all",
    });

    expect(map(failures, ({ step }) => step)).toEqual(["prettier"]);

    expect(project.read("src/index.ts")).toBe(
      "export const value: number = 2\n",
    );

    expect(project.read(".runs")).toBe("run\n");
  });

  test("runs only the contributed steps declaring a check under --all", async () => {
    const { project } = await createGateRepository();

    project.write(
      "engrenage.config.ts",
      `export default {
  environments: { src: { execution: { syntax: "2026-10" } } },
  extensions: [
    {
      name: "gate-fixture",
      contributes: {
        "gate.steps": [
          {
            name: "fixture-run",
            stage: "checks",
            audience: "agents",
            async load() {
              return async () => ({ ok: false, output: "run failed" });
            },
          },
          {
            name: "fixture-check",
            stage: "checks",
            audience: "agents",
            async load() {
              return async () => ({ ok: true, output: "" });
            },
            check: {
              async load() {
                return async () => ({ ok: false, output: "fixture failed" });
              },
            },
          },
        ],
      },
    },
  ],
};
`,
    );

    loadConfig.refresh(project.root);

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "all",
    });

    expect(failures).toEqual([
      { step: "fixture-check", output: "fixture failed" },
    ]);
  });

  test("leaves out the checks --skip names under --all", async () => {
    const { project } = await createGateRepository(["exit 3"]);

    project.write("src/index.ts", 'export const value: number = "text";\n');

    const config = await loadConfig(project.root);

    const { failures, timings } = await runGate(config, {
      mode: "all",
      skip: ["typecheck", "prettier", "exit 3"],
    });

    expect(failures).toEqual([]);

    expect(
      flatMap(timings.groups, ({ steps }) => map(steps, ({ name }) => name)),
    ).not.toContain("typecheck");

    await expect(
      runGate(config, { mode: "all", skip: ["absent"] }),
    ).rejects.toThrow("No whole-project check is named absent");

    await expect(
      runGate(config, { mode: "worktree", skip: ["typecheck"] }),
    ).rejects.toThrow("Only the whole-project gate leaves out steps");
  });

  test("fails --all on a failing test outside the changed files", async () => {
    const {
      project,
    } = await createGateRepository([], ["typescript", "vitest"]);

    project.write(
      "tests/value.test.ts",
      'import { expect, test } from "vitest";\n\ntest("value", () => {\n  expect(1).toBe(2);\n});\n',
    );

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "all",
    });

    expect(failures).toContainEqual({
      step: "vitest",
      output: expect.stringContaining("value"),
    });
  });

  test("reports a failing check before a failing command", async () => {
    const { project } = await createGateRepository(["exit 3"]);

    project.write("src/index.ts", 'export const value: number = "text";\n');

    const { failures } = await runGate(await loadConfig(project.root), {
      mode: "worktree",
    });

    expect(map(failures, ({ step }) => step)).toEqual(["typecheck", "exit 3"]);
  });

  test("passes a failing file inside an agent worktree under the ignore defaults", async () => {
    const {
      project,
      git,
      commit,
    } = await createGateRepository([], ["eslint", "prettier", "typescript"]);

    project.write(
      "eslint.config.ts",
      'import { defineEslintConfig } from "@auaust/engrenage/eslint";\n\nexport default defineEslintConfig();\n',
    );

    project.write(
      ".gitignore",
      "# @ignore defaults\n\n# @ignore project\n\n# @end\n",
    );

    const config = await loadConfig(project.root);

    await settleChanges(config, {
      check: false,
      failures: await runSync(config),
    });

    commit("fixture");

    project.write(".claude/worktrees/x/src/a.ts", "export var a: any = 1\n");
    loadConfig.refresh(project.root);

    expect(git("check-ignore", ".claude/worktrees/x/src/a.ts")).toBe(
      ".claude/worktrees/x/src/a.ts\n",
    );

    expect(
      await runGate(await loadConfig(project.root), { mode: "worktree" }),
    ).toMatchObject({ failures: [], warnings: [] });

    expect(project.read(".claude/worktrees/x/src/a.ts")).toBe(
      "export var a: any = 1\n",
    );
  });

  test("runs no ESLint fix in a project without ESLint installed", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2;\n");

    git("add", "src/index.ts");

    const config = await loadConfig(project.root);

    const contributions = await config.context.registry.contributions(
      "gate.steps",
      config,
    );

    expect(map(contributions, ({ entry }) => entry.name)).not.toContain(
      "eslint",
    );

    expect(await runGate(config, { mode: "staged" })).toMatchObject({
      failures: [],
      warnings: [],
    });
  });

  test("runs no Prettier fix in a project without Prettier installed", async () => {
    const {
      project,
      git,
    } = await createGateRepository(undefined, ["typescript"]);

    project.write("src/index.ts", "export const value: number = 2\n");

    git("add", "src/index.ts");

    expect(
      await runGate(await loadConfig(project.root), {
        mode: "staged",
      }),
    ).toMatchObject({ failures: [], warnings: [] });

    expect(project.read("src/index.ts")).toBe(
      "export const value: number = 2\n",
    );
  });

  test("passes a synced project with a pnpm warning under sync --check, shown again from the stamp", async () => {
    const { project } = await createGateRepository();

    project.write(
      "package.json",
      JSON.stringify({
        name: "project",
        type: "module",
        devDependencies: {
          prettier: "*",
          typescript: "*",
        },
        devEngines: {
          packageManager: {
            name: "pnpm",
            version: `^${readTestPnpmVersions().previousMajor}`,
            onFail: "download",
          },
        },
      }),
    );

    const reporter = createTestReporter();

    const config = await loadConfig(project.root, { reporter });

    await settleChanges(config, {
      check: false,
      failures: await runSync(config),
    });

    expect(reporter.warnings).toContainEqual(
      expect.stringContaining("engrenage pnpm upgrade"),
    );

    loadConfig.refresh(project.root);

    const {
      failures,
      warnings,
    } = await runGate(await loadConfig(project.root), { mode: "worktree" });

    expect(failures).toEqual([]);

    expect(warnings).toContainEqual({
      step: "sync --check",
      output: expect.stringContaining("engrenage pnpm upgrade"),
    });

    expect(
      await runGate(await loadConfig(project.root), { mode: "worktree" }),
    ).toMatchObject({
      warnings,
      checked: { reused: true },
    });
  });
});
