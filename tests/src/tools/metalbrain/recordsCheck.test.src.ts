import { rmSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { flatMap, map } from "@auaust/toolkit/array";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createSyncedRepository } from "#tests/helpers/createSyncedRepository.ts";
import { measuredTimeout } from "#tests/helpers/measuredTimeout.ts";
import { renderHostedConfig } from "#tests/helpers/renderHostedConfig.ts";
import { runExecutable } from "#tests/helpers/runExecutable.ts";
import { runGate } from "#workflows/gate/operations/runGate.ts";

const backlog = ".ai/backlog/tools.yml";

function renderGroup(purpose: string) {
  return `purpose: ${purpose}
entries:
  - id: BL-3fa9c1
    created: 2026-11-20T00:00:00Z
    title: A claim about the build
    sites:
      - notes.md
`;
}

async function createRepository() {
  const { project } = await createSyncedRepository(
    {
      "package.json": JSON.stringify({
        name: "project",
        type: "module",
        devDependencies: { "@auaust/metalbrain": "*", "prettier": "*" },
      }),
      "engrenage.config.ts": `export default { agents: { preferred: ["claude"], gate: { commands: ["true"] } } };\n`,
      ".config/metalbrain.mjs": `import { wordCaps } from "./caps.mjs";\n${renderHostedConfig("{ wordCaps }")}`,
      ".config/caps.mjs": "export const wordCaps = {};\n",
      ".gitignore": "node_modules\n",
      "notes.md": "# Notes\n",
      [backlog]: renderGroup("Tools."),
      ".ai/scratchpad.md": "# Scratchpad\n",
    },
    ["@auaust/metalbrain", "prettier"],
  );

  return {
    project,
    async check() {
      loadConfig.refresh(project.root);

      const {
        failures,
        timings,
      } = await runGate(await loadConfig(project.root), { mode: "worktree" });

      return {
        failures,
        ran: flatMap(timings.groups, ({ name, steps }) => {
          return name === "checks" || name === "commands" || name === "fixes"
            ? map(steps, (step) => step.name)
            : [];
        }),
      };
    },
  };
}

const failure = (text: string) => {
  return {
    step: "agent records",
    output: expect.stringContaining(text) as string,
  };
};

describe(
  "agent records",
  { timeout: measuredTimeout({ secondsAlone: 8 }) },
  () => {
    test("is the only step a change to records or the scratchpad runs, failing on what it breaks", async () => {
      const { project, check } = await createRepository();

      project.write(".ai/scratchpad.md", "# Scratchpad\n\n-   An idea\n");

      expect(await check()).toEqual({ failures: [], ran: ["agent records"] });

      project.write(
        backlog,
        renderGroup("Tools.").replace("BL-3fa9c1", "BL-3fa9"),
      );

      expect(await check()).toEqual({
        failures: [failure("expected an ID as <prefix>-xxxxxx")],
        ran: ["agent records"],
      });
    });

    test("checks the records left by a deleted one", async () => {
      const { project, check } = await createRepository();

      rmSync(project.resolve(backlog));

      expect(await check()).toEqual({ failures: [], ran: ["agent records"] });
    });

    test("runs on a change to what metalbrain's config imports", async () => {
      const { project } = await createRepository();

      project.write(
        ".config/caps.mjs",
        "export const wordCaps = { backlogEntry: 1 };\n",
      );

      const {
        status,
        output,
      } = runExecutable(project.root, ["engrenage", "gate", "--worktree"]);

      expect(status).toBe(1);

      expect(output).toMatch(
        /agent records[^]*over the backlogEntry word cap of 1/u,
      );
    });

    test("runs on the removal of a file a record cites", async () => {
      const { project, check } = await createRepository();

      rmSync(project.resolve("notes.md"));

      const { failures } = await check();

      expect(failures).toContainEqual(failure("`notes.md` names no file"));
    });
  },
);
