import { describe, expect, test } from "vitest";

import { map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { gateIdentity } from "#tests/constants.ts";
import { createGateRepository } from "#tests/helpers/createGateRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { checkAgentStop } from "#workflows/gate/operations/checkAgentStop.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";

async function createPassedRepository() {
  const { project } = await createGateRepository(undefined, [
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
  agents: { gate: { commands: [] } },
  extensions: [
    {
      name: "gate-fixture",
      contributes: {
        "gate.steps": [
          {
            name: "recorder",
            stage: "checks",
            audience: "agents",
            async load() {
              return async ({ context }: { context: { root: string } }, { files }: { files: readonly string[] }) => {
                await appendFile(context.root + "/.runs-files", [...files].sort().join(" ") + "\\n");

                return { ok: !files.includes(".ai/reports/refused.md"), output: "refused", warnings: files.includes("src/index.ts") ? "noted" : "" };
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

  loadConfig.refresh(project.root);

  const config = await loadConfig(project.root);

  expect(await runGate(config, { mode: "worktree" })).toMatchObject({
    failures: [],
  });

  project.write(".runs-files", "");

  return { project, config };
}

describe("runGate", { timeout: measuredTimeout({ secondsAlone: 8.5 }) }, () => {
  test("keeps failing-stop escapes separate for runtime, session and agent", async () => {
    const { project } = await createGateRepository();

    project.write("src/index.ts", 'export const value: number = "text";\n');

    const config = await loadConfig(project.root);

    expect(await checkAgentStop(config, gateIdentity)).toContain("typecheck");

    expect(await checkAgentStop(config, gateIdentity)).toBeUndefined();

    expect(
      await checkAgentStop(config, {
        ...gateIdentity,
        runtime: "another",
      }),
    ).toContain("typecheck");

    expect(
      await checkAgentStop(config, {
        ...gateIdentity,
        session: "another",
      }),
    ).toContain("typecheck");

    expect(
      await checkAgentStop(config, {
        ...gateIdentity,
        agent: "another",
      }),
    ).toContain("typecheck");
  });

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

  test("checks again a commit whose content the stop did not pass", async () => {
    const { project, git } = await createGateRepository();

    project.write("src/index.ts", "export const value: number = 2;\n");

    const config = await loadConfig(project.root);

    expect(await checkAgentStop(config, gateIdentity)).toBeUndefined();

    project.write("src/index.ts", "export const value: number = 3;\n");

    git("add", "src/index.ts");

    expect(await runGate(config, { mode: "staged" })).toMatchObject({
      failures: [],
      warnings: [],
      checked: { reused: false },
    });

    expect(project.read(".runs")).toBe("run\nrun\n");
  });

  test("checks only the agent files written since the worktree passed, keeping its warnings", async () => {
    const { project, config } = await createPassedRepository();

    project.write(".ai/friction.yml", "entries: []\n");
    project.write(".ai/reports/task.md", "# Task\n");

    expect(await runGate(config, { mode: "worktree" })).toMatchObject({
      failures: [],
      warnings: [{ step: "recorder", output: "noted" }],
      checked: { reused: false },
    });

    expect(project.read(".runs-files")).toBe(
      ".ai/friction.yml .ai/reports/task.md\n",
    );

    expect(await runGate(config, { mode: "worktree" })).toMatchObject({
      checked: { reused: true },
    });
  });

  test("fails a stop on an agent file a step refuses after the worktree passed", async () => {
    const { project, config } = await createPassedRepository();

    project.write(".ai/reports/refused.md", "# Task\n");

    expect(await checkAgentStop(config, gateIdentity)).toContain("refused");
  });

  test("checks every changed file once another file changed since the worktree passed", async () => {
    const { project, config } = await createPassedRepository();

    project.write(".ai/reports/task.md", "# Task\n");
    project.write("src/index.ts", "export const value: number = 3;\n");

    expect(await checkAgentStop(config, gateIdentity)).toBeUndefined();

    expect(project.read(".runs-files")).toBe(
      ".ai/reports/task.md engrenage.config.ts src/index.ts\n",
    );
  });
});
