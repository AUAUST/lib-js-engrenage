import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { gateIdentity } from "#tests/constants.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { checkAgentStop } from "#workflows/gate/operations/checkAgentStop.ts";

const fault = 'export const value: number = "text";\n';

async function createStoppingRepository() {
  const { project, git } = await createGateRepository();

  const config = await loadConfig(project.root);

  function stop(
    files: readonly string[],
    identity: Partial<Record<keyof typeof gateIdentity, string>> = {},
  ) {
    return checkAgentStop(config, {
      ...gateIdentity,
      ...identity,
      files: map(files, (file) => project.resolve(file)),
    });
  }

  return {
    project,
    git,
    config,
    stop,
  };
}

describe(
  "checkAgentStop",
  {
    timeout: measuredTimeout({ secondsAlone: 4 }),
  },
  () => {
    test("refuses only over type errors in the run's files", async () => {
      const { project, stop } = await createStoppingRepository();

      project.write("src/index.ts", fault);
      project.write("src/own.ts", "export const own: number = 2;\n");

      expect(await stop(["src/own.ts"])).toBeUndefined();

      project.write("src/own.ts", 'export const own: number = "text";\n');

      const reason = await stop(["src/own.ts"]);

      expect(reason).toContain("src/own.ts(1,14)");
      expect(reason).not.toContain("src/index.ts");
    });

    test("lets each run stop again on its unchanged files, whatever others write", async () => {
      const { project, stop } = await createStoppingRepository();

      const files = ["src/index.ts"];

      project.write("src/index.ts", fault);

      expect(await stop(files)).toContain("typecheck");

      project.write("src/other.ts", 'export const other: number = "text";\n');

      expect(await stop(files)).toBeUndefined();

      expect(await stop(files, { runtime: "another" })).toContain("typecheck");
      expect(await stop(files, { session: "another" })).toContain("typecheck");
      expect(await stop(files, { agent: "another" })).toContain("typecheck");

      project.write("src/index.ts", `${fault}\n`);

      expect(await stop(files)).toContain("typecheck");
    });

    test("passes a run whose files are all removed", async () => {
      const { project, stop } = await createStoppingRepository();

      project.write("src/other.ts", fault);

      expect(await stop(["src/removed.ts"])).toBeUndefined();
    });

    test("ends while another process holds the gate lock, writing no project file", async () => {
      const { project, git, config, stop } = await createStoppingRepository();

      const cache = await config.resolve("cache");

      const lock = `${cache.for("gate")}/lock`;

      await mkdir(dirname(lock), { recursive: true });

      await writeFile(
        lock,
        JSON.stringify({
          pid: process.ppid,
          token: "held",
          label: "worktree gate",
          started: "",
        }),
      );

      const unformatted = "export const   value: number = 2\n";

      project.write("src/index.ts", unformatted);

      const status = git("status", "--porcelain");

      expect(await stop(["src/index.ts"])).toBeUndefined();

      expect(project.read("src/index.ts")).toBe(unformatted);
      expect(git("status", "--porcelain")).toBe(status);
    });
  },
);
