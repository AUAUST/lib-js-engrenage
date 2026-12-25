import { join } from "node:path";

import { expect, test, vi } from "vitest";

import { loadInstructionInputs, writeAgentFiles } from "#metalbrain/commands";
import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { workflowTimeout } from "#tests/constants.ts";
import { checkInstalledAgents } from "#tests/helpers/checkInstalledAgents.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPackage } from "#tests/helpers/linkPackage.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-adfd1d)
vi.setConfig({ testTimeout: workflowTimeout });

async function fixture(skills: readonly string[] = ["implement"]) {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": `import { format } from ${JSON.stringify(import.meta.resolve("prettier"))};

export default { preferred: ["claude"], github: { repository: "acme/consumer", planning: true }, host: { format: (content, filepath) => format(content, { filepath }) } };`,
    "AGENTS.md": "Instructions\n",
    "CLAUDE.md": "@AGENTS.md\n",
    ".claude/settings.json": "{}\n",
  });

  const source = await loadOwnSource(project.root);

  await addAgentSkills(await loadInstructionInputs(source), skills);

  await writeAgentFiles(source, { parts: ["settings"] });

  await source.formatWrites();

  await source.filesystem.flush();

  return source;
}

test("reports generated configuration without asserting runtime trust or changing files", async () => {
  const source = await fixture();

  const findings = await checkInstalledAgents(source);

  expect(findings.some(({ status }) => status === "conflicting")).toBe(false);

  expect(findings).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "configured",
        message: expect.stringContaining("2.1.318"),
      }),
      expect.objectContaining({
        status: "runtime-unverified",
        message: expect.stringContaining("user/system"),
      }),
    ]),
  );

  expect(source.filesystem.changes()).toEqual([]);
});

test("distinguishes an unavailable client from another unverified version", async () => {
  const source = await fixture();

  expect(
    await checkInstalledAgents(source, { unstarted: new Error("ENOENT") }),
  ).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "unsupported",
        message: expect.stringContaining("unavailable"),
      }),
    ]),
  );

  expect(
    await checkInstalledAgents(source, { stdout: "2.1.400 (Claude Code)" }),
  ).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "runtime-unverified",
        message: expect.stringContaining("2.1.400"),
      }),
    ]),
  );
});

test("recognizes inspected Claude capabilities while leaving effective overrides unverified", async () => {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"] };',
    "AGENTS.md": "Instructions",
    "CLAUDE.md": "@AGENTS.md",
    ".claude/settings.json": '{"disableAllHooks":true}',
  });

  const source = await loadOwnSource(project.root);

  await writeAgentFiles(source, { parts: ["settings"] });

  const findings = await checkInstalledAgents(source, {
    stdout: "2.1.318 (Claude Code)",
  });

  expect(findings).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "configured",
        message: expect.stringContaining("2.1.318"),
      }),
      expect.objectContaining({
        status: "disabled",
        message: expect.stringContaining("disableAllHooks"),
      }),
      expect.objectContaining({
        status: "runtime-unverified",
        message: expect.stringContaining("user/system"),
      }),
    ]),
  );
});

test("reports a missing installed skill when its agent file remains", async () => {
  const source = await fixture();

  await source.filesystem.remove(".claude/skills/implement/SKILL.md");

  expect(await checkInstalledAgents(source)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "conflicting",
        message: expect.stringContaining(".claude/skills/implement/SKILL.md"),
      }),
    ]),
  );
});

test("accepts a skill whose rendered table sync formats", async () => {
  const source = await fixture(["walking"]);

  const findings = await checkInstalledAgents(source);

  expect(findings).toContainEqual(
    expect.objectContaining({
      status: "configured",
      message: expect.stringContaining(".claude/skills/walking/SKILL.md"),
    }),
  );
});

test("accepts what a sync stages before formatting it, and still reports a file it leaves conflicting", async () => {
  const { root, filesystem } = await fixture(["implement", "walking"]);

  await filesystem.write(".claude/agents/worker.md", "The project's own.\n");

  await filesystem.flush();

  linkPackage(
    "@auaust/engrenage",
    join(root, "node_modules/@auaust/engrenage"),
  );

  const source = await loadOwnSource(root);

  await writeAgentFiles(source);

  const findings = await checkInstalledAgents(source);

  expect(findings.filter(({ status }) => status === "conflicting")).toEqual([
    expect.objectContaining({
      message: expect.stringContaining(".claude/agents/worker.md"),
    }),
  ]);
});

test("reports each preferred agent whose hook synchronization the project turns off", async () => {
  const project = createTemporaryProject({
    ".config/metalbrain.mjs": 'export default { preferred: ["claude"], claudeSettings: false };',
  });

  const findings = await checkInstalledAgents(
    await loadOwnSource(project.root),
  );

  expect(findings.filter(({ status }) => status === "disabled")).toEqual([
    expect.objectContaining({ agent: "claude" }),
  ]);
});
