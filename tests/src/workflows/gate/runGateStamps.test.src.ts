import { rmSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { flatMap, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";
import type { GateRunReport } from "#workflows/gate/types";

function listRanSteps({ timings }: GateRunReport): readonly string[] {
  return flatMap(timings.groups, ({ steps }) => map(steps, ({ name }) => name));
}

async function createPassedRepository() {
  const { project, git } = await createGateRepository(undefined, [
    "prettier",
    "typescript",
    "@auaust/metalbrain",
  ]);

  project.write(
    "engrenage.config.ts",
    `import { appendFile } from "node:fs/promises";

export default {
  environments: { src: { execution: { syntax: "2026-10" } } },
  src: { structure: { purpose: "The code." } },
  tooling: { structure: { purpose: "The config." } },
  agents: { gate: { commands: ["echo run >> .runs"] } },
  extensions: [
    {
      name: "gate-fixture",
      owns: {
        files: {
          reference: { formatted: false, linted: false, readBy: ["recorder"], locate: () => ({ directory: "reference" }) },
        },
      },
      contributes: {
        "gate.steps": [
          {
            name: "recorder",
            stage: "checks",
            audience: "agents",
            async load() {
              return async ({ context }: { context: { root: string } }, { files }: { files: readonly string[] }) => {
                await appendFile(context.root + "/.runs-files", [...files].sort().join(" ") + "\\n");

                return { ok: !files.includes("reference/refused.md"), output: "refused", warnings: files.includes("src/index.ts") ? "noted" : "" };
              };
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
  project.write("reference/kept.md", "# Kept\n");

  loadConfig.refresh(project.root);

  const config = await loadConfig(project.root);

  expect(await runGate(config, { mode: "worktree" })).toMatchObject({
    failures: [],
  });

  project.write(".runs-files", "");

  return {
    project,
    git,
    config,
  };
}

describe("runGate", { timeout: measuredTimeout({ secondsAlone: 8.5 }) }, () => {
  test("returns from the stamp on a tree that already passed", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2;\n");

    git("add", "src/index.ts");

    const config = await loadConfig(project.root);

    expect(await runGate(config, { mode: "staged" })).toMatchObject({
      failures: [],
      warnings: [],
      checked: { scope: 1, reused: false },
    });

    const reused = await runGate(config, { mode: "staged" });

    expect(reused).toMatchObject({
      failures: [],
      warnings: [],
      checked: { scope: 1, reused: true },
    });

    expect(map(reused.timings.groups, ({ name }) => name)).toEqual([
      "local",
      "stamp",
    ]);

    expect(project.read(".runs")).toBe("run\n");
  });

  test("checks again a commit whose content the worktree gate did not pass", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2;\n");

    const config = await loadConfig(project.root);

    expect(await runGate(config, { mode: "worktree" })).toMatchObject({
      failures: [],
    });

    project.write("src/index.ts", "export const value: number = 3;\n");

    git("add", "src/index.ts");

    expect(await runGate(config, { mode: "staged" })).toMatchObject({
      failures: [],
      warnings: [],
      checked: { reused: false },
    });

    expect(project.read(".runs")).toBe("run\nrun\n");
  });

  test("checks a record written since the worktree passed by its only step, and no local file, keeping its warnings", async () => {
    const { project, config } = await createPassedRepository();

    project.write(".ai/friction.yml", "entries: []\n");
    project.write(".ai/reports/task.md", "# Task\n");

    const report = await runGate(config, { mode: "worktree" });

    expect(report).toMatchObject({
      failures: [],
      warnings: [{ step: "recorder", output: "noted" }],
      checked: { reused: false },
    });

    const ran = listRanSteps(report);

    expect(ran).toContain("agent records");
    expect(ran).not.toContain("sync --check");
    expect(ran).not.toContain("prettier");
    expect(ran).not.toContain("recorder");

    expect(await runGate(config, { mode: "worktree" })).toMatchObject({
      checked: { reused: true },
    });
  });

  test("fails on a stated file its step refuses after the worktree passed", async () => {
    const { project, config } = await createPassedRepository();

    project.write("reference/refused.md", "# Task\n");

    expect(await runGate(config, { mode: "worktree" })).toMatchObject({
      failures: [{ step: "recorder", output: "refused" }],
    });
  });

  test("checks every changed file by the steps reading it once another file changed since the worktree passed", async () => {
    const { project, config } = await createPassedRepository();

    project.write(".ai/reports/task.md", "# Task\n");
    project.write("src/index.ts", "export const value: number = 3;\n");

    expect(await runGate(config, { mode: "worktree" })).toMatchObject({
      failures: [],
    });

    expect(project.read(".runs-files")).toBe(
      "engrenage.config.ts reference/kept.md src/index.ts\n",
    );
  });

  test("commits what the worktree passed without its code checks, checking the records written since", async () => {
    const { project, git, config } = await createPassedRepository();

    project.write(".ai/friction.yml", "entries: []\n");

    git(
      "add",
      "engrenage.config.ts",
      "src/index.ts",
      "reference/kept.md",
      ".ai/friction.yml",
    );

    const report = await runGate(config, { mode: "staged" });

    expect(report).toMatchObject({
      failures: [],
      warnings: [{ step: "recorder", output: "noted" }],
      checked: { reused: false },
    });

    const ran = listRanSteps(report);

    expect(ran).toContain("agent records");
    expect(ran).not.toContain("sync --check");
    expect(ran).not.toContain("typecheck");
    expect(ran).not.toContain("batiment map --check");
    expect(ran).not.toContain("recorder");
    expect(project.read(".runs")).toBe("run\n");

    project.write(".ai/missing.yml", "entries: []\n");

    expect(await runGate(config, { mode: "staged" })).toMatchObject({
      failures: [],
      checked: { reused: true },
    });
  });

  test("checks a whole commit once another file changed since the worktree passed", async () => {
    const { project, git, config } = await createPassedRepository();

    project.write(".ai/friction.yml", "entries: []\n");
    project.write("notes.md", "# Notes\n");

    git("add", "src/index.ts", ".ai/friction.yml");

    expect(await runGate(config, { mode: "staged" })).toMatchObject({
      failures: [],
      checked: { reused: false },
    });

    expect(project.read(".runs-files")).toBe("src/index.ts\n");

    expect(project.read(".runs")).toBe("run\nrun\n");
  });

  test("runs only the steps a deleted stated file names", async () => {
    const { project, git, config } = await createPassedRepository();

    git("add", ".");
    git("commit", "--no-verify", "-m", "base");

    rmSync(project.resolve("reference/kept.md"));

    const report = await runGate(config, { mode: "worktree" });

    expect(report).toMatchObject({
      failures: [],
      checked: { scope: 1, reused: false },
    });

    expect(listRanSteps(report)).toEqual(expect.arrayContaining(["recorder"]));

    expect(listRanSteps(report)).not.toContain("typecheck");
    expect(project.read(".runs-files")).toBe("\n");
    expect(project.read(".runs")).toBe("run\n");
  });

  test("checks again a stated file deleted since the worktree passed it uncommitted", async () => {
    const { project, config } = await createPassedRepository();

    rmSync(project.resolve("reference/kept.md"));

    const report = await runGate(config, { mode: "worktree" });

    expect(report).toMatchObject({
      failures: [],
      checked: { reused: false },
    });

    expect(listRanSteps(report)).toContain("recorder");
    expect(listRanSteps(report)).not.toContain("typecheck");
  });

  test("type-checks a deleted source file beside an edited record", async () => {
    const { project, config } = await createPassedRepository();

    rmSync(project.resolve("src/index.ts"));
    project.write(".ai/friction.yml", "entries: []\n");

    const ran = listRanSteps(await runGate(config, { mode: "worktree" }));

    expect(ran).toContain("typecheck");
    expect(ran).toContain("agent records");
    expect(project.read(".runs")).toBe("run\nrun\n");
  });
});
