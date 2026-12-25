import { expect, test } from "vitest";

import { claudeRuntime } from "#metalbrain/claude/constants";
import { loadInstructionInputs } from "#metalbrain/commands";
import { addAgentRules, installAgentsFile } from "#metalbrain/instructions";
import {
  createReferenceFiller,
  updateInstructionFiles,
} from "#metalbrain/runtimes";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

async function createHost() {
  const { root } = createTemporaryProject({
    ".config/metalbrain.mjs": "export default {};",
    "snippets/note.md": "A note of the project.\n",
  });

  const {
    workspace,
    filesystem,
    fragments,
    instructions,
    renderer,
  } = await loadInstructionInputs(await loadOwnSource(root));

  return {
    workspace: { ...workspace, agents: ["claude"] },
    filesystem,
    agents: { attribution: false, snippetsDir: "snippets" },
    fragments,
    instructions,
    renderer,
    runtimes: [claudeRuntime],
    roots: { repository: ".git", workspace: "workspace.yaml" },
    syncCommand: "host update",
    describeOption(name: string) {
      return `\`${name}\` in the host's config`;
    },
  } as const;
}

test("installs, updates and fills instruction files for a host whose config sets no agent", async () => {
  const host = await createHost();

  await installAgentsFile(host);

  await updateInstructionFiles(host);

  const { filesystem } = host;

  expect(await filesystem.read("AGENTS.md")).toContain(
    "<!-- @reference @auaust/engrenage/metalbrain/sections/compass.md -->",
  );

  expect(await filesystem.exists(".claude/rules/no-attribution.md")).toBe(true);

  const fill = createReferenceFiller(host);

  expect(await fill(["note.md"], "AGENTS.md")).toEqual({
    body: expect.stringContaining("A note of the project."),
  });

  expect(await fill(["absent-package/note.md"], "AGENTS.md")).toEqual({
    unresolved: expect.stringContaining("absent-package"),
  });
});

test("names the host's command for a rule following an option", async () => {
  await expect(
    addAgentRules(await createHost(), ["attribution"]),
  ).rejects.toThrow(
    "`attribution` in the host's config; set that option and run host update instead",
  );
});
