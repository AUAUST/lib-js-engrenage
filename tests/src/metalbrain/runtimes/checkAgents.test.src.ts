import { expect, test, vi } from "vitest";

import { loadInstructionInputs } from "#metalbrain/commands";
import { addAgentSkills } from "#metalbrain/runtimes/operations/addAgentSkills.ts";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import { formatChanges } from "#project/sync";
import { workflowTimeout } from "#tests/constants.ts";
import { checkInstalledAgents } from "#tests/helpers/checkInstalledAgents.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { linkPrettier } from "#tests/helpers/linkPrettier.ts";
import { createProjectSource } from "#tools/metalbrain/adapters/createProjectSource.ts";
import { syncClaudeSettings } from "#tools/metalbrain/claude";

// @debt fixed budget for cold module loading and whole-project work under machine load (BL-adfd1d)
vi.setConfig({ testTimeout: workflowTimeout });

async function fixture(skills: readonly string[] = ["implement"]) {
  const project = createTemporaryProject({
    "package.json": '{"type":"module","repository":"github:acme/consumer","devDependencies":{"prettier":"*"}}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
    "AGENTS.md": "Instructions\n",
    "CLAUDE.md": "@AGENTS.md\n",
    ".claude/settings.json": "{}\n",
  });

  linkPrettier(project.resolve("node_modules/prettier"));

  const config = await loadConfig(project.root);

  await addAgentSkills(
    await loadInstructionInputs(createProjectSource(config)),
    skills,
  );

  await syncClaudeSettings(config);

  await formatChanges(config);

  await config.context.filesystem.flush();

  return config;
}

test("reports generated configuration without asserting runtime trust or changing files", async () => {
  const config = await fixture();

  const findings = await checkInstalledAgents(config);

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

  expect(config.context.filesystem.changes()).toEqual([]);
});

test("distinguishes an unavailable client from another unverified version", async () => {
  const config = await fixture();

  expect(
    await checkInstalledAgents(config, { unstarted: new Error("ENOENT") }),
  ).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "unsupported",
        message: expect.stringContaining("unavailable"),
      }),
    ]),
  );

  expect(
    await checkInstalledAgents(config, { stdout: "2.1.400 (Claude Code)" }),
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
    "package.json": '{"type":"module","repository":"github:acme/consumer"}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };',
    "AGENTS.md": "Instructions",
    "CLAUDE.md": "@AGENTS.md",
    ".claude/settings.json": '{"disableAllHooks":true}',
  });

  const config = await loadConfig(project.root);

  await syncClaudeSettings(config);

  const findings = await checkInstalledAgents(config, {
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
  const config = await fixture();

  await config.context.filesystem.remove(".claude/skills/implement/SKILL.md");

  expect(await checkInstalledAgents(config)).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        status: "conflicting",
        message: expect.stringContaining(".claude/skills/implement/SKILL.md"),
      }),
    ]),
  );
});

test("accepts a skill whose rendered table sync formats", async () => {
  const config = await fixture(["walking"]);

  const findings = await checkInstalledAgents(config);

  expect(findings).toContainEqual(
    expect.objectContaining({
      status: "configured",
      message: expect.stringContaining(".claude/skills/walking/SKILL.md"),
    }),
  );
});

test("reports each preferred agent whose hook synchronization the project turns off", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["claude"], claudeSettings: false } };',
  });

  const findings = await checkInstalledAgents(await loadConfig(project.root));

  expect(findings.filter(({ status }) => status === "disabled")).toEqual([
    expect.objectContaining({ agent: "claude" }),
  ]);
});

test("requires none of Claude's files of a contributed runtime stating no settings check", async () => {
  const project = createTemporaryProject({
    "package.json": '{"type":"module"}',
    "engrenage.config.ts": 'export default { agents: { preferred: ["fixture"] }, extensions: [{ name: "fixture", contributes: { "agents.runtimes": [{ name: "fixture" }] } }] };',
    "AGENTS.md": "Instructions",
  });

  const messages = (
    await checkInstalledAgents(await loadConfig(project.root))
  ).map(({ message }) => message);

  expect(messages).toContain("AGENTS.md: present");

  expect(
    messages.filter((message) => /CLAUDE\.md|\.claude\//u.test(message)),
  ).toEqual([]);
});
