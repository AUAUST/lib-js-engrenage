import { describe, expect, test } from "vitest";

import { last } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { deferGateFailures } from "#workflows/gate/operations/deferGateFailures.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";
import { runMessageGate } from "#workflows/gate/operations/runMessageGate.ts";

const broken = 'export const value: number = "unfinished";\n';

const finished = "export const value: number = 2;\n";

const failing = [{ step: "typecheck" }];

async function createRepository() {
  const { project, git, commit } = await createGateRepository([]);

  git("branch", "-M", "main");

  const config = await loadConfig(project.root);

  async function runHooks(message: string) {
    const staged = await deferGateFailures(
      config,
      await runGate(config, { mode: "staged" }),
    );

    project.write(".git/COMMIT_EDITMSG", `${message}\n`);

    const checked = await runMessageGate(
      project.resolve(".git/COMMIT_EDITMSG"),
      { audience: "agents", config },
    );

    return { staged, checked };
  }

  return {
    project,
    git,
    commit,
    runHooks,
  };
}

describe(
  "handover commits",
  { timeout: measuredTimeout({ secondsAlone: 7.2 }) },
  () => {
    test("lets only a handover hold failures off the main branch, then gates its files with the next commit", async () => {
      const { project, git, commit, runHooks } = await createRepository();

      git("switch", "--quiet", "-c", "work");

      project.write("src/index.ts", broken);

      git("add", "-A");

      const refused = await runHooks("imp: thing");

      expect(refused.staged.failures).toEqual([]);

      expect(refused.checked.failures).toMatchObject(failing);

      const held = await runHooks("snap: thing");

      expect(held.checked).toMatchObject({ failures: [], warnings: failing });

      commit("snap: thing");

      project.write("notes.md", "Other.\n");

      git("add", "-A");

      const unfinished = await runHooks("imp: other");

      expect(unfinished.checked.failures).toMatchObject(failing);

      project.write("src/index.ts", finished);

      git("add", "-A");

      const completing = await runHooks("imp: thing");

      expect(completing.staged.failures).toEqual([]);

      expect(completing.checked.failures).toEqual([]);
    });

    test("gates the main branch as any commit, and refuses a handover there", async () => {
      const { project, git, runHooks } = await createRepository();

      project.write("src/index.ts", broken);

      git("add", "-A");

      const { staged } = await runHooks("snap: thing");

      expect(staged.failures).toMatchObject(failing);

      expect(last(staged.warnings)?.output).toContain("on another branch");

      project.write("src/index.ts", finished);

      git("add", "-A");

      const { checked } = await runHooks("snap: thing");

      expect(checked.failures).toMatchObject([
        { output: expect.stringContaining("git switch -c") },
      ]);
    });

    test("refuses a local file in a handover too", async () => {
      const { project, git, runHooks } = await createRepository();

      git("switch", "--quiet", "-c", "work");

      project.write(".env.local", "SECRET=1\n");

      git("add", "-f", ".env.local");

      const { staged } = await runHooks("snap: thing");

      expect(staged.failures).toMatchObject([{ step: "local files" }]);
    });

    test("refuses a merge into the main branch bringing an uncompleted handover", async () => {
      const { project, git, commit, runHooks } = await createRepository();

      git("switch", "--quiet", "-c", "work");

      project.write("src/index.ts", finished);

      commit("snap: thing");

      git("switch", "--quiet", "main");

      git("merge", "--no-ff", "--no-commit", "work");

      const { checked } = await runHooks("Merge branch 'work'");

      expect(checked.failures).toMatchObject([
        { output: expect.stringContaining("snap: thing") },
      ]);

      git("merge", "--abort");

      git("switch", "--quiet", "work");

      project.write("notes.md", "Other.\n");

      commit("imp: other");

      git("switch", "--quiet", "main");

      git("merge", "--no-ff", "--no-commit", "work");

      const completed = await runHooks("Merge branch 'work'");

      expect(completed.checked.failures).toEqual([]);
    });
  },
);
